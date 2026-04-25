# Logical Components — Unit 3: Evaluation, Dashboard, Analytics, Recognition

---

## 1. Module Overview

### New Modules (6)

| Module | Components | Exports | Dependencies |
|---|---|---|---|
| EvaluationsModule | Controller, Service, DTO | EvaluationsService | PrismaModule, AuthModule (guards), EventEmitterModule |
| CommentsModule | Controller, Service, DTO | — | PrismaModule, AuthModule (guards) |
| DashboardModule | Controller, Service, Gateway, EventHandler, DTO | — | PrismaModule, AuthModule (SessionValidationService), EventEmitterModule |
| AnalyticsModule | Controller, Service | — | PrismaModule, AuthModule (guards) |
| RecognitionModule | Controller, Service, EventHandler | RecognitionService | PrismaModule, AuthModule (guards), NotificationsModule, EventEmitterModule |
| NotificationsModule | Service (Console), Interface | INotificationsService | PrismaModule (for bulk email data fetch) |

### Modified Modules (2)

| Module | Change | Reason |
|---|---|---|
| AuthModule | Extract SessionValidationService from AuthGuard, export it | Q5: A — shared validation for REST + WebSocket |
| CampaignsModule (Unit 2) | Add EventEmitter emit('campaign.closed') in cron transition | Q4: B — event-driven recognition trigger |

---

## 2. AuthModule Refactoring

### New Component: SessionValidationService
```
Location: backend/src/auth/session-validation.service.ts

Methods:
  validateToken(token: string): Promise<SessionValidationResult>
    - Find session by token
    - Check not expired
    - Find user, check active
    - Return { userId, userRole, sessionId }
    - Throw UnauthorizedException on any failure

Type:
  SessionValidationResult = { userId: string, userRole: Role, sessionId: string }
```

### AuthGuard Refactoring
```
Before: AuthGuard contains inline session validation logic (~15 lines)
After:  AuthGuard calls SessionValidationService.validateToken(token)
        AuthGuard still handles: Bearer extraction, password change check, request attachment
```

### AuthModule Export Update
```
exports: [AuthGuard, RolesGuard, SessionValidationService, ...decorators]
```

---

## 3. EvaluationsModule

### Source Files
```
backend/src/evaluations/
  evaluations.module.ts
  evaluations.controller.ts
  evaluations.service.ts
  dto/
    create-evaluation.dto.ts
```

### Controller (3 endpoints)
- `POST /evaluations` → submitEvaluation [PANEL_MEMBER]
- `GET /evaluations/idea/:ideaId` → getIdeaEvaluations [EMPLOYEE, PANEL_MEMBER, ADMIN]
- `GET /evaluations/idea/:ideaId/breakdown` → getEvaluatorBreakdown [ADMIN]

### Service Methods
- `create(dto, evaluatorId)` — validate, map scores, persist, emit event
- `getAggregatedScores(ideaId, userId, userRole)` — aggregate with role-based visibility
- `getEvaluatorBreakdown(ideaId)` — per-evaluator detail for admin
- `hasEvaluated(ideaId, evaluatorId)` — check duplicate

### Event Emission
- After successful create: `eventEmitter.emit('evaluation.created', { campaignId, ideaId })`

---

## 4. CommentsModule

### Source Files
```
backend/src/comments/
  comments.module.ts
  comments.controller.ts
  comments.service.ts
  dto/
    create-comment.dto.ts
```

### Controller (3 endpoints)
- `POST /comments` → createComment [EMPLOYEE, PANEL_MEMBER, ADMIN]
- `GET /comments/idea/:ideaId` → listComments [EMPLOYEE, PANEL_MEMBER, ADMIN]
- `DELETE /comments/:id` → deleteComment [ADMIN]

### Service Methods
- `create(dto, userId)` — validate idea exists + submitted, trim content, persist
- `findByIdea(ideaId)` — ordered by createdAt ASC, include author
- `delete(commentId, adminId)` — log deletion at WARN, hard-delete

---

## 5. DashboardModule

### Source Files
```
backend/src/dashboard/
  dashboard.module.ts
  dashboard.controller.ts
  dashboard.service.ts
  dashboard.gateway.ts
  dashboard.event-handler.ts
  dto/
    leaderboard-filter.dto.ts
```

### Controller (2 endpoints)
- `GET /dashboard/campaign/:campaignId` → getCampaignDashboard [EMPLOYEE, PANEL_MEMBER, ADMIN]
- `GET /dashboard/leaderboard/:campaignId` → getLeaderboard [EMPLOYEE, PANEL_MEMBER, ADMIN]

### Service Methods
- `getCampaignDashboard(campaignId, userRole)` — aggregate, role-based score filtering
- `getLeaderboard(campaignId, sortBy, userRole)` — aggregate, sort, rank, tie-break
- `calculateCompositeScore(avgF, avgI, avgN)` — (avgF + avgI + avgN) / 3

### Gateway (WebSocket)
- `handleConnection(client)` — token validation via SessionValidationService
- `handleDisconnect(client)` — cleanup + log
- `handleJoinCampaign(client, { campaignId })` — join role-based room
- `broadcastDashboardUpdate(campaignId, data)` — emit to 3 role rooms with filtered data
- `broadcastLeaderboardUpdate(campaignId, data)` — emit to 3 role rooms with filtered data

### Event Handler
- `@OnEvent('evaluation.created')` → re-query dashboard + leaderboard, broadcast to rooms

### Room Naming Convention
| Role | Room Name |
|---|---|
| ADMIN | `campaign:{campaignId}:admin` |
| PANEL_MEMBER | `campaign:{campaignId}:panel` |
| EMPLOYEE | `campaign:{campaignId}:employee` |

---

## 6. AnalyticsModule

### Source Files
```
backend/src/analytics/
  analytics.module.ts
  analytics.controller.ts
  analytics.service.ts
```

### Controller (2 endpoints)
- `GET /analytics/campaign/:campaignId` → getCampaignAnalytics [ADMIN]
- `GET /analytics/campaign/:campaignId/export` → exportCsv [ADMIN]

### Service Methods
- `getCampaignAnalytics(campaignId)` — summary stats, ranked ideas, score distribution
- `generateCsvExport(campaignId)` — in-memory Buffer with UTF-8 BOM

---

## 7. RecognitionModule

### Source Files
```
backend/src/recognition/
  recognition.module.ts
  recognition.controller.ts
  recognition.service.ts
  recognition.event-handler.ts
```

### Controller (3 endpoints)
- `GET /recognition` → getRecognitionWall [EMPLOYEE, PANEL_MEMBER, ADMIN]
- `GET /recognition/campaign/:campaignId` → getCampaignRecognition [EMPLOYEE, PANEL_MEMBER, ADMIN]
- `GET /recognition/:id/certificate-data` → getCertificateData [EMPLOYEE, PANEL_MEMBER, ADMIN]

### Service Methods
- `identifyAndPersistRecognition(campaignId)` — idempotent top-3, badges, persist, trigger emails
- `getRecognitionWall()` — all recognitions ordered by campaign closedDate DESC
- `getCampaignRecognition(campaignId)` — filtered by campaign
- `getCertificateData(recognitionId)` — single record with joins

### Event Handler
- `@OnEvent('campaign.closed')` → call identifyAndPersistRecognition(campaignId)

---

## 8. NotificationsModule

### Source Files
```
backend/src/notifications/
  notifications.module.ts
  notifications.service.ts          # ConsoleNotificationsService
  notifications.interface.ts        # INotificationsService
```

### Interface: INotificationsService
- `sendRecognitionEmail(data: RecognitionEmailData): Promise<void>`
- `sendBulkRecognitionEmails(campaignId: string): Promise<void>`

### Console Implementation
- Logs email content at INFO level via pino
- Logs bulk summary with sent/failed counts
- Registered as provider with token `'INotificationsService'`

---

## 9. Module Dependency Graph

```
AppModule
  ├── EventEmitterModule.forRoot()     ← NEW (global)
  ├── AuthModule                       ← MODIFIED (exports SessionValidationService)
  ├── CampaignsModule                  ← MODIFIED (emits campaign.closed event)
  ├── EvaluationsModule
  │     ├── imports: PrismaModule, AuthModule
  │     └── uses: EventEmitter (evaluation.created)
  ├── CommentsModule
  │     └── imports: PrismaModule, AuthModule
  ├── DashboardModule
  │     ├── imports: PrismaModule, AuthModule (SessionValidationService)
  │     └── listens: evaluation.created event
  ├── AnalyticsModule
  │     └── imports: PrismaModule, AuthModule
  ├── RecognitionModule
  │     ├── imports: PrismaModule, AuthModule, NotificationsModule
  │     └── listens: campaign.closed event
  └── NotificationsModule
        └── imports: PrismaModule
```

### Cross-Module Communication (Event-Driven Only)
| Event | Producer | Consumer | Payload |
|---|---|---|---|
| `evaluation.created` | EvaluationsService | DashboardEventHandler | `{ campaignId, ideaId }` |
| `campaign.closed` | CampaignsService (Unit 2) | RecognitionEventHandler | `{ campaignId }` |

### No Circular Dependencies
- EvaluationsModule → (event) → DashboardModule (no import)
- CampaignsModule → (event) → RecognitionModule (no import)
- RecognitionModule → NotificationsModule (direct import, one-way)

---

## 10. Prisma Migration

### Schema Change
```prisma
model Evaluation {
  // ... existing fields ...
  comment  String?   // Optional evaluation comment, max 2000 chars
}
```

### Migration
```bash
npx prisma migrate dev --name add-evaluation-comment
```

### CampaignsService Modification (Unit 2)
Add EventEmitter injection and emit in the cron transition logic:
```typescript
// In checkAndTransitionCampaigns(), after transitioning to CLOSED:
this.eventEmitter.emit('campaign.closed', { campaignId: campaign.id });
```

---

## 11. New Source Files Summary

| Module | New Files | Modified Files |
|---|---|---|
| Auth (refactor) | session-validation.service.ts | auth.guard.ts, auth.module.ts |
| Evaluations | 4 (module, controller, service, dto) | — |
| Comments | 4 (module, controller, service, dto) | — |
| Dashboard | 6 (module, controller, service, gateway, event-handler, dto) | — |
| Analytics | 3 (module, controller, service) | — |
| Recognition | 4 (module, controller, service, event-handler) | — |
| Notifications | 3 (module, service, interface) | — |
| Campaigns (Unit 2) | — | campaigns.service.ts, campaigns.module.ts |
| App | — | app.module.ts (6 new modules + EventEmitterModule) |
| Prisma | — | schema.prisma |
| Config | — | env.validation.ts, .env.example |

**Total**: ~24 new source files + ~7 modified files + test files
