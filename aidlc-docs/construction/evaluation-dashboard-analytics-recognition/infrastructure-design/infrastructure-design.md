# Infrastructure Design — Unit 3: Evaluation, Dashboard, Analytics, Recognition

## Overview

Unit 3 continues the local-only development pattern from Units 1 and 2. No new AWS infrastructure is added. The primary infrastructure additions are: WebSocket server (Socket.IO on the same HTTP port), NestJS EventEmitter module (global), 5 new environment variables, and one Prisma migration (Evaluation.comment). SES is deferred entirely — email notifications use a console mock.

---

## 1. WebSocket Server Configuration

### Socket.IO on Same Port

| Property | Value |
|---|---|
| Port | Same as REST API (PORT env var, default 3000) |
| Adapter | Socket.IO via @nestjs/platform-socket.io |
| Namespace | `/dashboard` |
| CORS origin | `WS_CORS_ORIGIN` env var (default: `http://localhost:3001`) |
| CORS credentials | `true` |
| Transport | WebSocket with polling fallback (Socket.IO default) |
| Ping interval | 25s (Socket.IO default) |
| Ping timeout | 20s (Socket.IO default) |

### How It Works
Socket.IO attaches to the existing NestJS HTTP server — no additional port or process needed. The `/dashboard` namespace isolates WebSocket traffic from REST endpoints on the same port.

### No Docker Compose Changes
WebSocket runs on the same port as the NestJS application. No new containers, ports, or services needed.

---

## 2. EventEmitter Module Registration

### Global Registration in AppModule
```typescript
import { EventEmitterModule } from '@nestjs/event-emitter';

@Module({
  imports: [
    EventEmitterModule.forRoot(),  // Global — available to all modules
    // ... existing modules
  ],
})
export class AppModule {}
```

### Event Channels

| Event Name | Producer | Consumer | Payload |
|---|---|---|---|
| `evaluation.created` | EvaluationsService | DashboardEventHandler | `{ campaignId: string, ideaId: string }` |
| `campaign.closed` | CampaignsService (Unit 2) | RecognitionEventHandler | `{ campaignId: string }` |

---

## 3. Environment Configuration (.env)

### Updated .env.example (Unit 3 Additions)

```env
# ── Database (Unit 0 — unchanged) ──
POSTGRES_USER=ideation_user
POSTGRES_PASSWORD=ideation_pass
POSTGRES_DB=ideation_portal
POSTGRES_PORT=5432
DATABASE_URL=postgresql://ideation_user:ideation_pass@localhost:5432/ideation_portal

# ── Application (Unit 0 — unchanged) ──
PORT=3000
NODE_ENV=development

# ── Session (Unit 0 — unchanged) ──
SESSION_EXPIRY_HOURS=8

# ── CORS (Unit 0 — unchanged) ──
CORS_ORIGIN=http://localhost:5173

# ── Rate Limiting (Unit 0 — unchanged) ──
RATE_LIMIT_GENERAL=100
RATE_LIMIT_AUTH=10

# ── Seed (Unit 0 — unchanged) ──
ADMIN_SEED_EMAIL=admin@carconnect.com.ec
ADMIN_SEED_PASSWORD=ChangeMe123!

# ── Auth (Unit 1 — unchanged) ──
BCRYPT_SALT_ROUNDS=10
MAX_LOGIN_ATTEMPTS=5
DEFAULT_USER_PASSWORD=ChangeMe123!
SESSION_CLEANUP_CRON=0 * * * *

# ── File Storage (Unit 2 — unchanged) ──
UPLOAD_DIR=./uploads
MAX_FILE_SIZE_MB=10
MAX_FILES_PER_IDEA=10

# ── Campaign Cron (Unit 2 — unchanged) ──
CAMPAIGN_TRANSITION_CRON=*/5 * * * *

# ── Email Notifications (Unit 3 — NEW) ──
EMAIL_PROVIDER=console
# SES_SENDER_EMAIL=noreply@example.com    # Uncomment when EMAIL_PROVIDER=ses
# SES_REGION=us-east-1                     # Uncomment when EMAIL_PROVIDER=ses

# ── Recognition (Unit 3 — NEW) ──
ORGANIZATION_NAME=Organization

# ── WebSocket (Unit 3 — NEW) ──
WS_CORS_ORIGIN=http://localhost:3001
```

### Environment Variable Validation (Unit 3 Additions)

| Variable | Type | Default | Validation |
|---|---|---|---|
| EMAIL_PROVIDER | string | console | Optional, must be `console` or `ses` |
| SES_SENDER_EMAIL | string | — | Required only if EMAIL_PROVIDER=ses |
| SES_REGION | string | us-east-1 | Optional, valid AWS region |
| ORGANIZATION_NAME | string | Organization | Optional, non-empty string |
| WS_CORS_ORIGIN | string | http://localhost:3001 | Optional, valid URL |

---

## 4. Prisma Migration Strategy

### New Migration for Unit 3

Unit 3 requires a Prisma schema migration to add:
1. `Evaluation.comment` column (String?, nullable)

**Migration command**:
```bash
npx prisma migrate dev --name add-evaluation-comment
```

**Migration sequence**:
```
Unit 0 migration (initial schema — 11 models, 5 enums)
  |
  v
Unit 1 migration (add LoginAttempt model + Category.campaignId)
  |
  v
Unit 2 migration (add Campaign.maxIdeasPerEmployee)
  |
  v
Unit 3 migration (add Evaluation.comment)
```

**Impact**: Existing Evaluation rows (if any) receive NULL for the comment column. No data loss.

---

## 5. Swagger Documentation

### New Swagger Tags for Unit 3

| Tag | Description |
|---|---|
| Evaluations | Idea evaluation and scoring endpoints |
| Comments | Idea commenting and moderation endpoints |
| Dashboard | Campaign dashboard and leaderboard endpoints |
| Analytics | Campaign analytics and CSV export endpoints |
| Recognition | Recognition wall and certificate data endpoints |
| WebSocket Events | Real-time WebSocket event documentation |

### WebSocket Events Swagger Tag

A dedicated Swagger tag documents WebSocket events for frontend developers. Since Swagger doesn't natively support WebSocket, events are documented as API descriptions using `@ApiExtraModels` and `@ApiTags`:

```typescript
@ApiTags('WebSocket Events')
@Controller('ws-docs')  // No actual routes — documentation only
export class WebSocketDocsController {
  /**
   * ## WebSocket Connection
   * Namespace: `/dashboard`
   * Auth: Bearer token in query param `?token=<bearer_token>`
   *
   * ## Client Events (emit)
   * - `joinCampaign` → { campaignId: string }
   *
   * ## Server Events (listen)
   * - `dashboardUpdate` → DashboardData payload
   * - `leaderboardUpdate` → LeaderboardEntry[] payload
   * - `error` → { message: string }
   *
   * ## Rooms
   * - `campaign:{campaignId}:admin` — Admin users
   * - `campaign:{campaignId}:panel` — Panel members
   * - `campaign:{campaignId}:employee` — Employees
   */
}
```

---

## 6. Local Development Startup Sequence (Updated)

```
1. Copy .env.example → .env (if not already done)
2. docker compose up -d              → Start PostgreSQL container
3. npm install                       → Install dependencies (includes new WS + EventEmitter packages)
4. npx prisma generate               → Regenerate Prisma Client
5. npx prisma migrate dev            → Run migrations (includes Unit 3: add-evaluation-comment)
6. npm run db:seed                   → Seed admin account (idempotent)
7. npm run start:dev                 → Start NestJS in watch mode
                                       → WebSocket server starts on same port
                                       → EventEmitter module initialized
                                       → Console email provider active
```

No new manual steps. WebSocket and EventEmitter are initialized automatically on application startup.

---

## 7. Deferred Infrastructure Decisions

| Component | Status | Notes |
|---|---|---|
| AWS SES (email) | Deferred entirely (Q3: A) | Console mock for now, add SES + CDK when needed |
| SES CDK stack | Deferred | No placeholder created |
| S3 bucket (file storage) | Deferred (Unit 2) | Unchanged |
| ECS Fargate (compute) | Deferred (Unit 1) | Unchanged |
| ALB (load balancer) | Deferred (Unit 1) | WebSocket will need sticky sessions when ALB is added |
| ECR (container registry) | Deferred (Unit 1) | Unchanged |
| CloudWatch Logs | Deferred (Unit 1) | Unchanged |
| CloudWatch Alarms | Deferred (Unit 1) | Unchanged |
| ElastiCache (WebSocket adapter) | Not needed | Single-instance Socket.IO sufficient for < 100 users |

### Future Production WebSocket Considerations
When production infrastructure is added:
1. ALB needs WebSocket support (sticky sessions or connection draining)
2. If multiple NestJS instances: Socket.IO Redis adapter for cross-instance broadcasting
3. WebSocket health check endpoint may be needed for ALB target group

---

## 8. Docker Compose (No Changes)

Unit 3 does not modify Docker Compose. The existing PostgreSQL service from Unit 0 is sufficient.

---

## 9. Security Compliance (Infrastructure)

| SECURITY Rule | Status | Notes |
|---|---|---|
| SECURITY-01 | Compliant (inherited) | No new data stores. Evaluation.comment in existing encrypted PostgreSQL. |
| SECURITY-04 | Compliant (extended) | WebSocket CORS restricted to WS_CORS_ORIGIN. Helmet applies to HTTP. |
| SECURITY-07 | N/A | No new network configuration. |
| SECURITY-08 | Compliant (extended) | WebSocket auth via token in handshake, validated by SessionValidationService. |
| SECURITY-09 | Compliant | .env gitignored. SES credentials not present (deferred). No default WS credentials. |
| SECURITY-10 | Compliant | All new deps pinned (socket.io, @nestjs/websockets, @nestjs/event-emitter). |
| SECURITY-12 | Compliant (extended) | Session-based auth extended to WebSocket connections. |
| SECURITY-14 | Deferred | Logs to stdout locally. CloudWatch deferred. |

---

## 10. Cost Impact

Unit 3 adds no AWS infrastructure costs. All development is local.

| Resource | Cost |
|---|---|
| Unit 0 infrastructure (VPC, RDS, NAT, Secrets Manager) | ~$48/month (or ~$0.40 with free tier) |
| Unit 1 additions | $0 (local only) |
| Unit 2 additions | $0 (local only) |
| Unit 3 additions | $0 (local only) |
| **Total** | **~$48/month** (unchanged) |
