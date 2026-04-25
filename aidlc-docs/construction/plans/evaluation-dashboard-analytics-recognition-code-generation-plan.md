# Code Generation Plan — Unit 3: Evaluation, Dashboard, Analytics, Recognition

## Unit Context
- **Unit**: Unit 3 — Evaluation, Dashboard, Analytics, Recognition
- **Stories**: US-14 to US-26 (13 stories)
- **Dependencies**: Unit 0 (database, common), Unit 1 (auth guards, decorators), Unit 2 (campaigns, ideas)
- **Modules**: EvaluationsModule, CommentsModule, DashboardModule, AnalyticsModule, RecognitionModule, NotificationsModule
- **Modifications**: AuthModule (SessionValidationService), CampaignsModule (event emission), AppModule (new imports)

## Story Traceability

| Step | Stories Covered |
|---|---|
| Steps 1-2 | Foundation (all stories) |
| Steps 3-4 | US-14, US-15, US-16 (Evaluation) |
| Steps 5-6 | US-17, US-18 (Comments) |
| Steps 7-8 | US-19, US-20 (Dashboard, Leaderboard, WebSocket) |
| Steps 9-10 | US-21, US-22 (Analytics, CSV Export) |
| Steps 11-13 | US-23, US-24, US-25, US-26 (Recognition, Notifications, Certificate) |
| Steps 14-15 | Infrastructure (all stories) |
| Steps 16-17 | Testing + Documentation |

---

## Step 1: Install Dependencies & Prisma Migration
- [x] Install new npm packages: @nestjs/websockets, @nestjs/platform-socket.io, socket.io, @nestjs/event-emitter, eventemitter2
- [x] Add Evaluation.comment field to schema.prisma
- [x] Run prisma migrate dev --name add-evaluation-comment
- [x] Regenerate Prisma Client

## Step 2: AuthModule Refactoring — SessionValidationService
- [x] Create `backend/src/auth/session-validation.service.ts` — extract token validation logic from AuthGuard
- [x] Refactor `backend/src/auth/guards/auth.guard.ts` — use SessionValidationService
- [x] Update `backend/src/auth/auth.module.ts` — add SessionValidationService to providers and exports

## Step 3: EvaluationsModule — Service & DTO
- [x] Create `backend/src/evaluations/dto/create-evaluation.dto.ts` — class-validator decorators
- [x] Create `backend/src/evaluations/evaluations.service.ts` — create, getAggregatedScores, getEvaluatorBreakdown, score mapping, event emission

## Step 4: EvaluationsModule — Controller & Module
- [x] Create `backend/src/evaluations/evaluations.controller.ts` — 3 endpoints with guards, Swagger decorators
- [x] Create `backend/src/evaluations/evaluations.module.ts` — imports, providers, exports

## Step 5: CommentsModule — Service & DTO
- [x] Create `backend/src/comments/dto/create-comment.dto.ts` — class-validator decorators
- [x] Create `backend/src/comments/comments.service.ts` — create, findByIdea, delete with audit logging

## Step 6: CommentsModule — Controller & Module
- [x] Create `backend/src/comments/comments.controller.ts` — 3 endpoints with guards, Swagger decorators
- [x] Create `backend/src/comments/comments.module.ts` — imports, providers

## Step 7: DashboardModule — Service & DTO
- [x] Create `backend/src/dashboard/dto/leaderboard-filter.dto.ts` — sortBy query param validation
- [x] Create `backend/src/dashboard/dashboard.service.ts` — getCampaignDashboard, getLeaderboard, calculateCompositeScore, role-based filtering

## Step 8: DashboardModule — Gateway, Event Handler, Controller & Module
- [x] Create `backend/src/dashboard/dashboard.gateway.ts` — Socket.IO gateway with token auth, role-based rooms, broadcast methods
- [x] Create `backend/src/dashboard/dashboard.event-handler.ts` — @OnEvent('evaluation.created') listener
- [x] Create `backend/src/dashboard/dashboard.controller.ts` — 2 REST endpoints + WebSocket docs controller
- [x] Create `backend/src/dashboard/dashboard.module.ts` — imports (AuthModule for SessionValidationService), providers, gateway registration

## Step 9: AnalyticsModule — Service
- [x] Create `backend/src/analytics/analytics.service.ts` — getCampaignAnalytics, generateCsvExport (Buffer + UTF-8 BOM)

## Step 10: AnalyticsModule — Controller & Module
- [x] Create `backend/src/analytics/analytics.controller.ts` — 2 endpoints (analytics + CSV export), Swagger decorators
- [x] Create `backend/src/analytics/analytics.module.ts` — imports, providers

## Step 11: NotificationsModule — Interface, Service & Module
- [x] Create `backend/src/notifications/notifications.interface.ts` — INotificationsService interface + RecognitionEmailData type
- [x] Create `backend/src/notifications/notifications.service.ts` — ConsoleNotificationsService implementation
- [x] Create `backend/src/notifications/notifications.module.ts` — provider with token 'INotificationsService', exports

## Step 12: RecognitionModule — Service & Event Handler
- [x] Create `backend/src/recognition/recognition.service.ts` — identifyAndPersistRecognition (idempotent), getRecognitionWall, getCampaignRecognition, getCertificateData
- [x] Create `backend/src/recognition/recognition.event-handler.ts` — @OnEvent('campaign.closed') listener

## Step 13: RecognitionModule — Controller & Module
- [x] Create `backend/src/recognition/recognition.controller.ts` — 3 endpoints with Swagger decorators
- [x] Create `backend/src/recognition/recognition.module.ts` — imports (NotificationsModule), providers

## Step 14: Modify CampaignsService — Event Emission
- [x] Modify `backend/src/campaigns/campaigns.service.ts` — inject EventEmitter2, emit 'campaign.closed' event in cron transition
- [x] Modify `backend/src/campaigns/campaigns.module.ts` — no changes needed (EventEmitterModule is global)

## Step 15: Update AppModule, Env Validation & Config
- [x] Modify `backend/src/app.module.ts` — add EventEmitterModule.forRoot() + 6 new module imports
- [x] Modify `backend/src/config/env.validation.ts` — add 5 new env vars validation
- [x] Update `backend/.env.example` — add Unit 3 env vars

## Step 16: Unit Tests
- [x] Create `backend/src/evaluations/evaluations.service.spec.ts` — score mapping, duplicate check, own-idea check, phase validation, aggregation
- [x] Create `backend/src/evaluations/evaluations.controller.spec.ts` — endpoint routing, guards, response format
- [x] Create `backend/src/comments/comments.service.spec.ts` — create, list, delete with logging
- [x] Create `backend/src/comments/comments.controller.spec.ts` — endpoint routing, guards
- [x] Create `backend/src/dashboard/dashboard.service.spec.ts` — aggregation, role-based filtering, leaderboard sorting, tie-breaking
- [x] Create `backend/src/dashboard/dashboard.gateway.spec.ts` — connection auth, room join, broadcast
- [x] Create `backend/src/analytics/analytics.service.spec.ts` — analytics aggregation, CSV generation, BOM
- [x] Create `backend/src/recognition/recognition.service.spec.ts` — top-3 identification, idempotency, badge assignment, tie-breaking
- [x] Create `backend/src/auth/session-validation.service.spec.ts` — token validation, expired session, inactive user

## Step 17: Code Generation Summary
- [x] Create `aidlc-docs/construction/evaluation-dashboard-analytics-recognition/code/code-generation-summary.md`

---

## File Summary

### New Files (~33)
| Category | Count | Files |
|---|---|---|
| Auth refactor | 1 | session-validation.service.ts |
| Evaluations | 4 | module, controller, service, dto |
| Comments | 4 | module, controller, service, dto |
| Dashboard | 6 | module, controller, service, gateway, event-handler, dto |
| Analytics | 3 | module, controller, service |
| Notifications | 3 | module, service, interface |
| Recognition | 4 | module, controller, service, event-handler |
| Unit Tests | 9 | 9 spec files |

### Modified Files (~7)
| File | Change |
|---|---|
| schema.prisma | Add Evaluation.comment |
| auth.guard.ts | Use SessionValidationService |
| auth.module.ts | Export SessionValidationService |
| campaigns.service.ts | Emit campaign.closed event |
| app.module.ts | Add EventEmitterModule + 6 modules |
| env.validation.ts | Add 5 env vars |
| .env.example | Add Unit 3 vars |
