# NFR Design Plan — Unit 3: Evaluation, Dashboard, Analytics, Recognition

## Unit Context
- **Unit**: Unit 3 — Evaluation, Dashboard, Analytics, Recognition
- **NFR Focus**: WebSocket gateway design, event-driven broadcast, score aggregation patterns, email abstraction, CSV export, recognition idempotency
- **Key Patterns Needed**: WebSocket auth guard, event emitter integration, role-based data filtering, fire-and-forget notifications

## Clarifying Questions

Please answer the following questions to help clarify the NFR design patterns for Unit 3.

## Question 1
How should the WebSocket gateway handle role-based data filtering for dashboard broadcasts?

A) Server sends full data to all clients in the room — frontend filters based on user role and campaign phase (simpler server, more client logic)
B) Server sends role-filtered data per client — iterate connected clients, filter per role before emitting (more server logic, less client responsibility)
C) Separate rooms per role (e.g., `campaign:{id}:admin`, `campaign:{id}:employee`) — broadcast different payloads to different rooms
X) Other (please describe after [Answer]: tag below)

[Answer]: C

## Question 2
How should the NotificationsService abstraction be structured for future SES swap?

A) Interface + concrete class — define INotificationsService interface, implement ConsoleNotificationsService, swap to SesNotificationsService later via module provider
B) Strategy pattern — NotificationsService accepts a provider strategy at construction, configurable via env var
C) Simple class with if/else — single NotificationsService with `if (EMAIL_PROVIDER === 'ses')` branches (simplest, refactor later)
X) Other (please describe after [Answer]: tag below)

[Answer]: A

## Question 3
How should the evaluation-to-dashboard event carry data?

A) Minimal event payload — emit only `{ campaignId, ideaId }`, dashboard handler re-queries the database for fresh data
B) Rich event payload — emit full recalculated DashboardData in the event, dashboard handler broadcasts directly without re-querying
C) Hybrid — emit `{ campaignId, ideaId, newEvaluation }`, dashboard handler does incremental update (avoids full re-query)
X) Other (please describe after [Answer]: tag below)

[Answer]: A

## Question 4
How should the recognition service integrate with the existing campaign cron job from Unit 2?

A) Direct service call — CampaignsService imports and calls RecognitionService.identifyAndPersistRecognition() during CLOSED transition
B) Event-driven — CampaignsService emits `campaign.closed` event, RecognitionModule listens and triggers recognition
C) Same transaction — recognition creation is part of the campaign phase transition transaction (atomic, but tighter coupling)
X) Other (please describe after [Answer]: tag below)

[Answer]: B

## Question 5
How should the DashboardGateway validate WebSocket tokens — reuse AuthGuard logic or separate implementation?

A) Extract shared validation logic into a reusable SessionValidationService used by both AuthGuard and DashboardGateway
B) Duplicate validation logic in DashboardGateway (simpler, avoids refactoring AuthGuard, acceptable for one gateway)
C) Use a NestJS WebSocket guard (WsGuard) that wraps the existing AuthGuard logic
X) Other (please describe after [Answer]: tag below)

[Answer]: A

---

## Execution Plan

### Phase 1: Design Patterns
- [x] WebSocket gateway pattern (auth, rooms, broadcast, disconnect)
- [x] Event-driven broadcast pattern (evaluation.created → dashboard update)
- [x] Role-based data filtering pattern (dashboard/leaderboard score visibility)
- [x] Score aggregation pattern (Prisma aggregate, composite calculation, tie-breaking)
- [x] CSV export pattern (in-memory Buffer, StreamableFile, UTF-8 BOM)
- [x] Recognition identification pattern (top-3, badges, idempotency, cron integration)
- [x] Email abstraction pattern (interface + console mock)
- [x] Comment moderation pattern (hard delete + structured audit log)

### Phase 2: Logical Components
- [x] EvaluationsModule (controller, service, DTO, event emission)
- [x] CommentsModule (controller, service, DTO)
- [x] DashboardModule (controller, service, gateway, event handler, DTO)
- [x] AnalyticsModule (controller, service)
- [x] RecognitionModule (controller, service)
- [x] NotificationsModule (service, interface)
- [x] Module dependency graph and cross-module communication
- [x] Prisma migration plan
