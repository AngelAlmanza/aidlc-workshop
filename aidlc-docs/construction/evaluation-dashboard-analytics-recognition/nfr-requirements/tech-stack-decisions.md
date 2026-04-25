# Tech Stack Decisions — Unit 3: Evaluation, Dashboard, Analytics, Recognition

---

## New Dependencies

| Technology | Version | Usage in Unit 3 | Rationale |
|---|---|---|---|
| @nestjs/websockets | ^10.x | WebSocket gateway infrastructure | NestJS official WebSocket module |
| @nestjs/platform-socket.io | ^10.x | Socket.IO adapter for NestJS | Q1: A — broad browser support, automatic reconnection, room-based subscriptions |
| socket.io | ^4.x | Socket.IO server (peer dependency) | Required by @nestjs/platform-socket.io |
| @nestjs/event-emitter | ^2.x | In-process event bus | Q2: B — decoupled evaluation → dashboard broadcast |
| eventemitter2 | ^6.x | Event emitter implementation (peer dependency) | Required by @nestjs/event-emitter |

### Dependencies NOT Added (Deferred)
| Technology | Reason | Future Path |
|---|---|---|
| @aws-sdk/client-ses | Q4: C — SES deferred, console mock only | Add when production email is needed |
| csv-stringify / papaparse | Not needed — manual CSV generation sufficient for basic format | Add if CSV complexity increases |

---

## Inherited Dependencies (from Units 0, 1, 2)

| Technology | Version | Usage in Unit 3 |
|---|---|---|
| @nestjs/schedule | ^4.x | Recognition triggered inside existing campaign cron |
| class-validator | ^0.14 | DTO validation for all Unit 3 DTOs |
| class-transformer | ^0.5 | DTO transformation |
| nestjs-pino | ^4.x | Structured logging for all 6 modules |
| Prisma Client | ^6.x | Database operations for evaluations, comments, recognition |
| @nestjs/swagger | ^7.x | Swagger documentation for all new endpoints |

---

## WebSocket Configuration

| Setting | Value | Rationale |
|---|---|---|
| Adapter | Socket.IO (via @nestjs/platform-socket.io) | Q1: A — automatic reconnection, room support, broad compatibility |
| Namespace | `/dashboard` | Isolates dashboard WebSocket from potential future namespaces |
| Auth mechanism | Bearer token in handshake query param | Q3 from functional design: A — same validation as REST |
| CORS origin | Configurable via `WS_CORS_ORIGIN` env var | Restricted to frontend origin |
| Max connections | 50 | Q6: A — sufficient for < 100 user base |
| Ping interval | 25s (Socket.IO default) | Detects stale connections |
| Ping timeout | 20s (Socket.IO default) | Disconnects unresponsive clients |
| Room naming | `campaign:{campaignId}` | Q8 from functional design: A — per-campaign rooms |

### Socket.IO Gateway Configuration Pattern
```typescript
@WebSocketGateway({
  namespace: '/dashboard',
  cors: {
    origin: process.env.WS_CORS_ORIGIN || 'http://localhost:3001',
    credentials: true,
  },
})
export class DashboardGateway implements OnGatewayConnection, OnGatewayDisconnect {
  // Token validation in handleConnection
  // Room join via 'joinCampaign' event
  // Broadcast via server.to(`campaign:${campaignId}`).emit(...)
}
```

---

## Event-Driven Broadcast Configuration

| Setting | Value | Rationale |
|---|---|---|
| Event bus | @nestjs/event-emitter (EventEmitter2) | Q2: B — decoupled, in-process |
| Event name | `evaluation.created` | Emitted by EvaluationsService after persist |
| Listener | DashboardModule event handler | Recalculates dashboard + broadcasts to room |
| Async | Yes (event handler is async) | Non-blocking for evaluation response |
| Error isolation | try/catch in listener | Broadcast failure doesn't affect evaluation response |

### Event Flow Pattern
```
EvaluationsService.create()
  → persist evaluation to DB
  → eventEmitter.emit('evaluation.created', { campaignId, ideaId })
  → return EvaluationResponse to client

DashboardEventHandler.onEvaluationCreated({ campaignId, ideaId })
  → recalculate dashboard data
  → gateway.broadcast('dashboardUpdate', data) to room
  → gateway.broadcast('leaderboardUpdate', data) to room
```

---

## Score Aggregation Configuration

| Setting | Value | Rationale |
|---|---|---|
| Strategy | On-the-fly Prisma aggregate | Q5: A — simple, always fresh, < 1000 evaluations |
| Prisma method | `prisma.evaluation.aggregate()` + `groupBy()` | Native Prisma aggregation, uses DB indexes |
| Caching | None | Fresh data on every request, acceptable at this scale |
| Indexes used | `@@index([ideaId])`, `@@index([campaignId, status])` | Existing indexes from Unit 0 schema |

### Aggregation Query Pattern
```typescript
// Per-idea aggregation
const result = await this.prisma.evaluation.aggregate({
  where: { ideaId },
  _avg: { feasibilityNumeric: true, impactNumeric: true, innovationNumeric: true },
  _count: true,
});

// Campaign-wide aggregation (for dashboard/leaderboard)
const results = await this.prisma.evaluation.groupBy({
  by: ['ideaId'],
  where: { idea: { campaignId, status: 'SUBMITTED' } },
  _avg: { feasibilityNumeric: true, impactNumeric: true, innovationNumeric: true },
  _count: true,
});
```

---

## CSV Export Configuration

| Setting | Value | Rationale |
|---|---|---|
| Strategy | In-memory Buffer | Q3: A — simple, sufficient for < 1000 ideas |
| Encoding | UTF-8 with BOM (0xEF, 0xBB, 0xBF) | Excel compatibility |
| Response type | NestJS StreamableFile | Consistent with Unit 2 file download pattern |
| Content-Type | `text/csv; charset=utf-8` | Standard CSV MIME type |
| Content-Disposition | `attachment; filename="{name}-analytics-{date}.csv"` | Triggers browser download |
| Max expected size | ~100 KB (1000 ideas × ~100 bytes/row) | Well within memory limits |

---

## Email Notification Configuration

| Setting | Value | Rationale |
|---|---|---|
| Provider | Console mock only (SES deferred) | Q4: C — no AWS dependency for local dev |
| Selection | `EMAIL_PROVIDER` env var | `console` (default) logs to stdout |
| Mock behavior | Log email content at INFO level via pino | Verifiable in application logs |
| Future SES path | Add @aws-sdk/client-ses when production email needed | Interface already defined, swap implementation |

### NotificationsService Interface
```typescript
interface INotificationsService {
  sendRecognitionEmail(data: RecognitionEmailData): Promise<void>;
  sendBulkRecognitionEmails(campaignId: string): Promise<void>;
}

// Console implementation (current)
// SES implementation (future — same interface)
```

---

## Environment Variables (Unit 3 Additions)

| Variable | Type | Default | Description |
|---|---|---|---|
| EMAIL_PROVIDER | string | console | Email provider: `console` (mock) or `ses` (future) |
| SES_SENDER_EMAIL | string | — | AWS SES sender email (required if EMAIL_PROVIDER=ses, unused for now) |
| SES_REGION | string | us-east-1 | AWS region for SES (unused for now) |
| ORGANIZATION_NAME | string | Organization | Organization name for certificate data |
| WS_CORS_ORIGIN | string | http://localhost:3001 | Allowed CORS origin for WebSocket |

These extend the Unit 0, 1, and 2 environment variable schemas. All existing variables remain unchanged.

---

## Prisma Migration (Unit 3)

### Schema Addition
```prisma
model Evaluation {
  // ... existing fields ...
  comment  String?   // Optional evaluation comment, max 2000 chars
}
```

### Migration Command
```bash
npx prisma migrate dev --name add-evaluation-comment
```

This adds the optional `comment` column to existing Evaluation rows (nullable, no default needed).

---

## Module File Structure (Unit 3)

```
backend/src/
  evaluations/
    evaluations.module.ts
    evaluations.controller.ts
    evaluations.service.ts
    dto/
      create-evaluation.dto.ts
  comments/
    comments.module.ts
    comments.controller.ts
    comments.service.ts
    dto/
      create-comment.dto.ts
  dashboard/
    dashboard.module.ts
    dashboard.controller.ts
    dashboard.service.ts
    dashboard.gateway.ts              # WebSocket gateway
    dashboard.event-handler.ts        # EventEmitter listener
    dto/
      leaderboard-filter.dto.ts
  analytics/
    analytics.module.ts
    analytics.controller.ts
    analytics.service.ts
  recognition/
    recognition.module.ts
    recognition.controller.ts
    recognition.service.ts
  notifications/
    notifications.module.ts
    notifications.service.ts          # Console mock implementation
    notifications.interface.ts        # INotificationsService interface
```

**Total new files**: ~20 source files + test files
