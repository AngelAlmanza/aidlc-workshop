# Deployment Architecture — Unit 1: Auth, Users, Admin

## Local Development Architecture (Primary)

```
+--------------------------------------------------+
|  Developer Machine                               |
|                                                  |
|  +------------------+  +----------------------+  |
|  | Docker Compose   |  | NestJS App (host)    |  |
|  |                  |  |                      |  |
|  | [PostgreSQL 16]  |<-| AuthModule           |  |
|  | Port: 5432       |  | UsersModule          |  |
|  | Volume: pgdata   |  | CategoriesModule     |  |
|  |                  |  | CommonModule (Unit 0) |  |
|  |                  |  | PrismaModule (Unit 0) |  |
|  |                  |  | HealthModule (Unit 0) |  |
|  |                  |  | Port: 3000           |  |
|  +------------------+  +----------------------+  |
|                                                  |
|  +------------------+                            |
|  | .env file        |                            |
|  | (all config)     |                            |
|  +------------------+                            |
+--------------------------------------------------+
```

### Text Alternative
```
Developer Machine
  Docker Compose: PostgreSQL 16 (port 5432, named volume pgdata)
  NestJS App (host process):
    - Unit 0: CommonModule, PrismaModule, HealthModule
    - Unit 1: AuthModule, UsersModule, CategoriesModule
    - Port: 3000
  .env file: all configuration (DB, auth, session, rate limiting)
```

---

## Request Flow (Local Development)

```
Client (browser/Postman)
  |
  | HTTP request to localhost:3000
  v
NestJS Application
  |
  +-- ThrottlerGuard (rate limiting per-IP)
  |
  +-- AuthGuard (session validation via DB)
  |     |
  |     +-- Query Session table (PostgreSQL)
  |     +-- Query User table (PostgreSQL)
  |
  +-- RolesGuard (role check from user context)
  |
  +-- Controller → Service → PrismaService
  |     |
  |     +-- Query/Mutate PostgreSQL
  |
  +-- TransformInterceptor (wrap in ApiResponse)
  |
  +-- LoggingInterceptor (JSON log to stdout)
  |
  v
HTTP Response to Client
```

### Text Alternative
```
Request flow:
  1. Client sends HTTP request to localhost:3000
  2. ThrottlerGuard checks rate limit (per-IP)
  3. AuthGuard extracts Bearer token, validates session in DB, loads user
  4. RolesGuard checks user role against @Roles() metadata
  5. Controller delegates to Service
  6. Service uses PrismaService to query/mutate PostgreSQL
  7. TransformInterceptor wraps response in ApiResponse<T>
  8. LoggingInterceptor logs request/response as JSON to stdout
  9. Response sent to client
```

---

## API Endpoint Map (Unit 1)

```
localhost:3000
  |
  +-- /health                    [GET]  Public, no auth
  |
  +-- /auth
  |     +-- /login               [POST] Public, rate limited (10/min)
  |     +-- /logout              [POST] Authenticated
  |     +-- /change-password     [POST] Authenticated
  |
  +-- /users
  |     +-- /                    [POST] Admin only
  |     +-- /                    [GET]  Admin only (paginated)
  |     +-- /me                  [GET]  Any authenticated
  |     +-- /:id                 [GET]  Admin only
  |     +-- /:id/deactivate     [PATCH] Admin only
  |     +-- /:id/activate       [PATCH] Admin only
  |     +-- /:id/role           [PATCH] Admin only
  |
  +-- /categories
        +-- /                    [GET]  Any authenticated
        +-- /                    [POST] Admin only
        +-- /:id                 [PUT]  Admin only
        +-- /:id/deactivate     [PATCH] Admin only
```

---

## Database Schema State After Unit 1

```
Unit 0 Models (unchanged):
  User, Session, Campaign, CampaignPhaseHistory,
  Category*, Idea, File, Evaluation, Comment, Recognition

Unit 0 Enums (unchanged):
  Role, CampaignPhase, IdeaStatus, ScoreValue, BadgeType

Unit 1 Additions:
  + LoginAttempt (new model)
  + Category.campaignId (new optional FK)

Total: 12 models, 5 enums
```

*Category modified with optional campaignId FK.

---

## Production Architecture (Deferred)

Production deployment is deferred. When ready, the target architecture will extend Unit 0's VPC:

```
+------------------------------------------------------------------+
|  VPC: 10.0.0.0/16                                                |
|                                                                   |
|  Public Subnets:                                                  |
|    [ALB] ──HTTPS──> Internet                                     |
|                                                                   |
|  Private Subnets:                                                 |
|    [ECS Fargate Tasks] <── ALB                                   |
|      NestJS App (Unit 0 + Unit 1 modules)                        |
|        |                                                          |
|        +──> [RDS PostgreSQL 16] (existing from Unit 0)           |
|                                                                   |
|  [Secrets Manager] ── DATABASE_URL, auth config                  |
|  [CloudWatch Logs] ── application logs                           |
|  [ECR] ── Docker image                                           |
+------------------------------------------------------------------+
```

### Text Alternative
```
Production (deferred):
  VPC (10.0.0.0/16)
    Public Subnets: ALB (HTTPS termination)
    Private Subnets: ECS Fargate (NestJS app) → RDS PostgreSQL 16
  Secrets Manager: DATABASE_URL + auth config
  CloudWatch Logs: application structured logs
  ECR: Docker image repository
```

This architecture will be fully designed when production deployment is needed.

---

## Security Compliance

| SECURITY Rule | Status | Control |
|---|---|---|
| SECURITY-01 | Compliant | RDS encryption + TLS (Unit 0); local dev uses unencrypted localhost (acceptable) |
| SECURITY-07 | Compliant | RDS in private subnet (Unit 0); local dev on localhost only |
| SECURITY-09 | Compliant | .env file gitignored; no credentials in source code |
| SECURITY-10 | Compliant | Dockerfile uses node:20-alpine (pinned); all deps locked |
| SECURITY-12 | Compliant (local) | Credentials in .env; production Secrets Manager deferred |
| SECURITY-14 | Deferred | Logs to stdout locally; CloudWatch deferred with production compute |
