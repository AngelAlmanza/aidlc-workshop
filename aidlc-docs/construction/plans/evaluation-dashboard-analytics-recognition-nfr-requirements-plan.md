# NFR Requirements Plan — Unit 3: Evaluation, Dashboard, Analytics, Recognition

## Unit Context
- **Unit**: Unit 3 — Evaluation, Dashboard, Analytics, Recognition
- **Modules**: EvaluationsModule, CommentsModule, DashboardModule, AnalyticsModule, RecognitionModule, NotificationsModule
- **Stories**: US-14 to US-26 (13 stories)
- **Key NFR Concerns**: WebSocket performance, score aggregation latency, CSV export streaming, email delivery reliability, real-time broadcast scalability

## Clarifying Questions

Please answer the following questions to help clarify the NFR requirements for Unit 3.

## Question 1
What WebSocket library should be used for real-time dashboard updates?

A) @nestjs/websockets with Socket.IO adapter (default NestJS WebSocket, broad browser support, automatic reconnection)
B) @nestjs/websockets with ws adapter (lightweight, raw WebSocket, no fallback)
C) Defer WebSocket — use HTTP polling for now, add WebSocket later
X) Other (please describe after [Answer]: tag below)

[Answer]: A

## Question 2
How should the dashboard broadcast be triggered after a new evaluation is submitted?

A) Synchronous — EvaluationsService directly calls DashboardGateway.broadcast() after persisting the evaluation (simple, immediate)
B) Event-driven — EvaluationsService emits a NestJS EventEmitter event, DashboardModule listens and broadcasts (decoupled, but still in-process)
C) Defer real-time — no broadcast on evaluation submit, client polls dashboard endpoint periodically
X) Other (please describe after [Answer]: tag below)

[Answer]: B

## Question 3
For the CSV export, how should large datasets be handled?

A) Generate entire CSV in memory as a Buffer, return as StreamableFile (simple, sufficient for < 1000 ideas)
B) Stream CSV rows directly to response using Node.js Transform stream (constant memory, handles large datasets)
C) Generate CSV to a temp file, then stream the file (disk-based, handles very large datasets)
X) Other (please describe after [Answer]: tag below)

[Answer]: A

## Question 4
What AWS SES SDK version should be used for the production email path?

A) @aws-sdk/client-ses v3 (modular, tree-shakeable, current AWS SDK)
B) aws-sdk v2 (legacy, larger bundle, but simpler API)
C) Defer SES dependency entirely — only implement the console mock for now, add SES later
X) Other (please describe after [Answer]: tag below)

[Answer]: C

## Question 5
Should evaluation aggregation queries be optimized with database-level views or materialized data?

A) Compute on-the-fly with Prisma aggregate queries (simple, always fresh, sufficient for < 1000 evaluations per idea)
B) Create a PostgreSQL materialized view for pre-computed scores (faster reads, requires refresh strategy)
C) Denormalize — store computed averages on the Idea model, update on each evaluation (fastest reads, more complex writes)
X) Other (please describe after [Answer]: tag below)

[Answer]: A

## Question 6
What concurrency level should WebSocket connections support for local development?

A) Up to 50 concurrent connections (sufficient for small team, < 100 users)
B) Up to 200 concurrent connections (moderate, covers full user base simultaneously)
C) No explicit limit — rely on Node.js defaults and OS limits
X) Other (please describe after [Answer]: tag below)

[Answer]: A

---

## Execution Plan

### Phase 1: Security Compliance Assessment
- [x] Map SECURITY rules to Unit 3 modules (WebSocket auth, input validation, access control, logging)
- [x] Identify compliance gaps and mitigations
- [x] Document known gaps with justification

### Phase 2: Performance Requirements
- [x] Define response time targets for all 14 endpoints
- [x] Define WebSocket latency targets (broadcast delay after evaluation)
- [x] Define CSV export performance targets
- [x] Define score aggregation query performance targets

### Phase 3: Reliability Requirements
- [x] Define error handling patterns for each module
- [x] Define WebSocket reconnection and graceful degradation
- [x] Define email failure handling and logging
- [x] Define recognition idempotency guarantees

### Phase 4: Tech Stack Decisions
- [x] Document new dependencies (WebSocket adapter, SES SDK)
- [x] Document environment variable additions
- [x] Document module file structure
- [x] Document Prisma migration (Evaluation.comment field)
