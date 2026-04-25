# NFR Requirements — Unit 3: Evaluation, Dashboard, Analytics, Recognition

---

## 1. Security Compliance Assessment

### SECURITY Rule Mapping

| Rule | Applicable | Status | Unit 3 Implementation |
|---|---|---|---|
| SECURITY-01 | Partial | Compliant (inherited) | No new data stores. Evaluation.comment field added to existing encrypted PostgreSQL. Local dev unencrypted (documented gap from Unit 0). |
| SECURITY-02 | N/A | N/A | No new network intermediaries in Unit 3. |
| SECURITY-03 | Yes | Compliant | All 6 modules use nestjs-pino structured logging. Security events (comment deletion, recognition creation, email failures, WS auth failures) logged at WARN/ERROR level with correlation ID. |
| SECURITY-04 | Partial | Compliant (inherited) | Helmet middleware from Unit 0 applies to all new endpoints. WebSocket CORS configured separately. |
| SECURITY-05 | Yes | Compliant | All DTOs validated via class-validator (CreateEvaluationDto, CreateCommentDto, LeaderboardFilterDto). ScoreValue enum validation. Comment max 2000 chars. WebSocket payloads validated. |
| SECURITY-06 | N/A | N/A | No new IAM policies. SES deferred. |
| SECURITY-07 | N/A | N/A | No new network configuration. |
| SECURITY-08 | Yes | Compliant | Per-controller @UseGuards(AuthGuard, RolesGuard). Object-level auth: evaluator cannot evaluate own idea, comment deletion admin-only, evaluator breakdown admin-only. WebSocket token validation in handshake. CORS restricted to configured origin. |
| SECURITY-09 | Yes | Compliant (inherited) | Production errors return generic messages via GlobalExceptionFilter. No default credentials. WebSocket error responses are generic. |
| SECURITY-10 | Yes | Compliant | New dependencies: @nestjs/websockets, @nestjs/platform-socket.io, socket.io, @nestjs/event-emitter — all pinned exact versions in package.json. No SES dependency (deferred). |
| SECURITY-11 | Yes | Compliant | Security logic isolated: AuthGuard/RolesGuard per controller, WebSocket auth in gateway handleConnection. Rate limiting inherited. Event-driven decoupling between evaluation and broadcast. |
| SECURITY-12 | Partial | Compliant (inherited) | Session-based auth extended to WebSocket (token in handshake query param, validated against Session table). MFA deferred (documented gap from Unit 1). |
| SECURITY-13 | N/A | N/A | No deserialization of untrusted data. No external CDN resources. |
| SECURITY-14 | Partial | Partially compliant | Security events logged (WS auth failures, comment deletions, recognition creation). Alerting deferred to infrastructure (documented gap from Unit 0). |
| SECURITY-15 | Yes | Compliant | All external calls (Prisma queries, WebSocket operations) wrapped in try/catch. Email failures logged but don't block recognition. WebSocket disconnection handled gracefully. Resource cleanup in error paths. |

### Known Gaps (Non-Blocking — Inherited)
1. **MFA deferred** (SECURITY-12) — documented in Unit 1, mitigated by session management + brute-force protection
2. **Alerting deferred** (SECURITY-14) — documented in Unit 0, mitigated by structured logging ready for CloudWatch
3. **Local encryption at rest** (SECURITY-01) — local dev only, production RDS encrypted (Unit 0)

---

## 2. Performance Requirements

### REST Endpoint Response Time Targets

| Endpoint | Method | Target | Notes |
|---|---|---|---|
| POST /evaluations | POST | < 200ms | Includes score mapping + persist + event emit |
| GET /evaluations/idea/:ideaId | GET | < 100ms | Aggregate query on indexed ideaId |
| GET /evaluations/idea/:ideaId/breakdown | GET | < 100ms | Join with User table, admin only |
| POST /comments | POST | < 100ms | Simple insert |
| GET /comments/idea/:ideaId | GET | < 100ms | Indexed query + author join |
| DELETE /comments/:id | DELETE | < 100ms | Single delete + log |
| GET /dashboard/campaign/:campaignId | GET | < 300ms | Aggregate across all ideas in campaign |
| GET /dashboard/leaderboard/:campaignId | GET | < 300ms | Aggregate + sort + rank |
| GET /analytics/campaign/:campaignId | GET | < 500ms | Full campaign aggregation + distribution |
| GET /analytics/campaign/:campaignId/export | GET | < 2s | CSV generation for up to 1000 ideas |
| GET /recognition | GET | < 200ms | Join across recognition + idea + campaign + user |
| GET /recognition/campaign/:campaignId | GET | < 100ms | Filtered by campaignId index |
| GET /recognition/:id/certificate-data | GET | < 100ms | Single record with joins |

### WebSocket Performance Targets

| Metric | Target | Notes |
|---|---|---|
| Connection handshake + auth | < 500ms | Token validation + room join |
| Broadcast latency (evaluation → client) | < 1s | Event emit → recalculate → broadcast |
| Max concurrent connections | 50 | Sufficient for < 100 user base |
| Reconnection | Automatic (Socket.IO built-in) | Exponential backoff, max 5 retries |

### Score Aggregation Performance

| Operation | Target | Strategy |
|---|---|---|
| Single idea aggregation | < 50ms | Prisma aggregate on indexed ideaId |
| Campaign-wide aggregation (all ideas) | < 200ms | Prisma groupBy on campaignId + status index |
| Leaderboard sort + rank | < 100ms | Application-level sort after DB aggregation |
| CSV generation (1000 ideas) | < 1s | In-memory Buffer, single DB query |

---

## 3. Reliability Requirements

### Error Handling Patterns

| Module | Error Scenario | Handling |
|---|---|---|
| EvaluationsModule | Duplicate evaluation (@@unique constraint) | Catch P2002 → 409 Conflict |
| EvaluationsModule | Idea not found | 404 Not Found |
| EvaluationsModule | Campaign not in EVALUATION phase | 400 Bad Request |
| EvaluationsModule | Evaluator evaluating own idea | 403 Forbidden |
| CommentsModule | Empty comment content | 400 Bad Request (class-validator) |
| CommentsModule | Idea not found | 404 Not Found |
| CommentsModule | Comment not found (delete) | 404 Not Found |
| DashboardModule | Campaign not in EVALUATION/CLOSED | 400 Bad Request |
| DashboardModule | WebSocket auth failure | Disconnect with error event |
| DashboardModule | Broadcast failure | Log error, don't crash gateway |
| AnalyticsModule | Campaign not in EVALUATION/CLOSED | 400 Bad Request |
| AnalyticsModule | CSV generation failure | 500 with generic message |
| RecognitionModule | Recognition already exists (idempotent) | Skip silently, log info |
| RecognitionModule | No evaluated ideas | Skip, log info |
| NotificationsModule | Email send failure | Log ERROR, continue (fire-and-forget) |

### WebSocket Resilience
- Socket.IO automatic reconnection with exponential backoff (built-in)
- Server-side: gateway catches all broadcast errors, logs, continues
- Client disconnect: automatic room cleanup by Socket.IO
- Invalid token on connect: immediate disconnect with `error` event containing generic message
- Stale connections: Socket.IO heartbeat (default 25s ping interval, 20s timeout)

### Recognition Idempotency
- @@unique([campaignId, badge]) prevents duplicate recognition records
- identifyAndPersistRecognition checks for existing records before creating
- If records exist, skip entirely (no error, no duplicate)
- Cron can safely re-run without side effects

### Email Failure Isolation
- Email sending is fire-and-forget (not awaited in recognition flow)
- Individual email failures logged at ERROR level
- Bulk send continues even if individual emails fail
- Recognition records are persisted regardless of email outcome
- No retry mechanism (log and move on)

---

## 4. Maintainability Requirements

### Module Organization
- Each module (Evaluations, Comments, Dashboard, Analytics, Recognition, Notifications) is self-contained
- Cross-module communication via NestJS EventEmitter (evaluation → dashboard broadcast)
- Shared types/interfaces in common module or co-located with DTOs
- WebSocket gateway isolated in DashboardModule

### Testing Requirements
- Unit tests for all services (score mapping, aggregation, tie-breaking, CSV generation)
- Unit tests for WebSocket gateway (connection, auth, room management, broadcast)
- Unit tests for recognition identification logic (top-3, tie-breaking, idempotency)
- Integration test scenarios documented in build-and-test stage

### Code Quality
- Strict TypeScript (inherited from Unit 0)
- ESLint + Prettier (inherited from Unit 0)
- All DTOs with class-validator decorators
- Structured logging for all security-relevant events
