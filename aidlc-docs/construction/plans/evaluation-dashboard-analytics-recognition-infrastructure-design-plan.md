# Infrastructure Design Plan — Unit 3: Evaluation, Dashboard, Analytics, Recognition

## Unit Context
- **Unit**: Unit 3 — Evaluation, Dashboard, Analytics, Recognition
- **Infrastructure Pattern**: Local-only development (consistent with Units 1 and 2)
- **Key Infrastructure Concerns**: WebSocket port/CORS configuration, EventEmitter registration, Prisma migration, new env vars
- **No New AWS Services**: SES deferred, no new storage, no new compute

## Clarifying Questions

Please answer the following questions to help clarify the infrastructure design for Unit 3.

## Question 1
Should the WebSocket server run on the same port as the REST API or a separate port?

A) Same port (default NestJS behavior — Socket.IO shares the HTTP server, simplest setup)
B) Separate port (e.g., 3002 for WebSocket) — requires additional port configuration but isolates traffic
C) Same port now, separate port later when production load balancer is added
X) Other (please describe after [Answer]: tag below)

[Answer]: A

## Question 2
Should the Swagger documentation include WebSocket event schemas (non-standard but useful for frontend developers)?

A) Yes — add a dedicated Swagger tag "WebSocket Events" with event names, payloads, and room conventions documented as API descriptions
B) No — document WebSocket events only in markdown (the NFR design docs are sufficient)
C) Yes — but in a separate AsyncAPI spec file instead of Swagger
X) Other (please describe after [Answer]: tag below)

[Answer]: A

## Question 3
For the deferred SES production path, should we create a placeholder CDK stack now?

A) No — defer entirely, add CDK stack when SES is actually needed (consistent with Unit 1/2 deferral pattern)
B) Yes — create an empty SesStack placeholder in CDK with TODO comments for future implementation
X) Other (please describe after [Answer]: tag below)

[Answer]: A

---

## Execution Plan

### Phase 1: Local Infrastructure
- [x] WebSocket server configuration (port, CORS, namespace)
- [x] EventEmitter module registration (global)
- [x] Environment variable additions (5 new vars)
- [x] .env.example update

### Phase 2: Prisma Migration
- [x] Evaluation.comment field migration
- [x] Migration sequence documentation

### Phase 3: Deployment Architecture
- [x] Local dev architecture diagram (updated with WebSocket + EventEmitter)
- [x] API endpoint map (14 new endpoints, 41 total)
- [x] WebSocket event map
- [x] Deferred production architecture sketch (updated with SES + WebSocket)

### Phase 4: Documentation
- [x] Swagger tags for Unit 3 modules
- [x] Updated startup sequence
- [x] Security compliance mapping
