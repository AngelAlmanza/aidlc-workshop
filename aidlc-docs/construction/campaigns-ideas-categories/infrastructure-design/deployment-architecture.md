# Deployment Architecture — Unit 2: Campaigns, Ideas, Categories

## Local Development Architecture (Primary)

```
+--------------------------------------------------+
|  Developer Machine                               |
|                                                  |
|  +------------------+  +----------------------+  |
|  | Docker Compose   |  | NestJS App (host)    |  |
|  |                  |  |                      |  |
|  | [PostgreSQL 16]  |<-| CampaignsModule      |  |
|  | Port: 5432       |  | IdeasModule          |  |
|  | Volume: pgdata   |  | FileStorageModule    |  |
|  |                  |  | AuthModule (Unit 1)  |  |
|  |                  |  | UsersModule (Unit 1) |  |
|  |                  |  | CategoriesModule(U1) |  |
|  +------------------+  | CommonModule (Unit 0)|  |
|                         | PrismaModule (Unit 0)|  |
|  +------------------+  | HealthModule (Unit 0)|  |
|  | uploads/         |  | Port: 3000           |  |
|  | (host directory) |<-|                      |  |
|  | .gitignored      |  +----------------------+  |
|  +------------------+                            |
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
    - Unit 2: CampaignsModule, IdeasModule, FileStorageModule
    - Port: 3000
  uploads/ directory: local file storage (host, gitignored)
  .env file: all configuration
```

---

## Request Flow — File Upload

```
Client (browser/Postman)
  |
  | POST /files/upload (multipart/form-data)
  v
NestJS Application
  |
  +-- ThrottlerGuard (rate limiting)
  +-- AuthGuard (session validation)
  +-- RolesGuard (EMPLOYEE role check)
  |
  +-- Multer middleware
  |     +-- fileFilter: validate MIME type (reject early)
  |     +-- limits: enforce 10 MB max
  |     +-- diskStorage: write to OS temp dir
  |
  +-- FileStorageController.uploadFile()
  |     +-- FileStorageService.upload()
  |           +-- Validate idea ownership (Prisma query)
  |           +-- Validate idea status = DRAFT
  |           +-- Count existing files (max 10 check)
  |           +-- Move file: temp → uploads/{ideaId}/{uuid}-{name}
  |           +-- Create File record (Prisma)
  |           +-- Return FileMetadata
  |
  +-- TransformInterceptor (wrap in ApiResponse)
  +-- LoggingInterceptor (JSON log)
  |
  v
HTTP 201 Response (ApiResponse<FileMetadata>)
```

### Text Alternative
```
File upload flow:
  1. Client sends multipart/form-data to POST /files/upload
  2. ThrottlerGuard, AuthGuard, RolesGuard validate request
  3. Multer fileFilter rejects invalid MIME types early
  4. Multer writes valid file to OS temp directory
  5. FileStorageService validates ownership, status, file count
  6. File moved from temp to uploads/{ideaId}/{uuid}-{filename}
  7. File record created in PostgreSQL
  8. ApiResponse<FileMetadata> returned to client
```

---

## Request Flow — Campaign Phase Transition (Cron)

```
@nestjs/schedule Cron (every 5 minutes)
  |
  v
CampaignsService.checkAndTransitionCampaigns()
  |
  +-- Query campaigns needing transition
  |     WHERE (phase=DRAFT AND activeStartDate<=now)
  |        OR (phase=ACTIVE AND evaluationStartDate<=now)
  |        OR (phase=EVALUATION AND closedDate<=now)
  |
  +-- If none found:
  |     Log: { event: CAMPAIGN_CRON_RUN, transitionsCount: 0 }
  |     Return
  |
  +-- prisma.$transaction (atomic)
  |     For each campaign:
  |       +-- Update campaign.phase
  |       +-- Create CampaignPhaseHistory record
  |
  +-- Log: { event: CAMPAIGN_CRON_RUN, transitionsCount, campaignIds }
  |
  v
Done (next run in 5 minutes)
```

### Text Alternative
```
Cron flow (every 5 minutes):
  1. Query all campaigns needing phase transition
  2. If none: log no-op, return
  3. Wrap all transitions in single DB transaction
  4. For each: update phase + create history record
  5. Log result with campaign IDs and count
```

---

## API Endpoint Map (Unit 2 Additions)

```
localhost:3000
  |
  +-- /health                        [GET]   Public (Unit 0)
  +-- /auth/...                               (Unit 1)
  +-- /users/...                              (Unit 1)
  +-- /categories/...                         (Unit 1)
  |
  +-- /campaigns                              (Unit 2 — NEW)
  |     +-- /                        [POST]  Admin only
  |     +-- /                        [GET]   Any authenticated (filterable)
  |     +-- /:id                     [GET]   Any authenticated
  |
  +-- /ideas                                  (Unit 2 — NEW)
  |     +-- /                        [POST]  Employee only (submit)
  |     +-- /draft                   [POST]  Employee only (save draft)
  |     +-- /my                      [GET]   Employee only (own ideas)
  |     +-- /                        [GET]   Any authenticated (submitted only)
  |     +-- /:id                     [GET]   Any authenticated (drafts: owner or 403)
  |     +-- /:id/draft               [PUT]   Employee only (owner)
  |     +-- /:id/submit              [POST]  Employee only (owner)
  |
  +-- /files                                  (Unit 2 — NEW)
        +-- /upload                  [POST]  Employee only (multipart/form-data)
        +-- /:id                     [GET]   Any authenticated (draft files: owner or 403)
        +-- /:id                     [DELETE] Employee only (owner, draft only)
```

**Total endpoints after Unit 2**: 14 (Unit 0-1) + 13 (Unit 2) = 27 endpoints

---

## Database Schema State After Unit 2

```
Unit 0 Models (unchanged):
  User, Session, CampaignPhaseHistory,
  Category, Idea, File, Evaluation, Comment, Recognition

Unit 1 Additions (unchanged):
  + LoginAttempt

Unit 1 Modifications (unchanged):
  + Category.campaignId (optional FK)

Unit 2 Modifications:
  + Campaign.maxIdeasPerEmployee (Int, default: 1)

Total: 12 models, 5 enums (no new models in Unit 2)
```

---

## Production Architecture (Deferred)

All production infrastructure remains deferred from Unit 1. When ready, the file storage component will be added:

```
+------------------------------------------------------------------+
|  VPC: 10.0.0.0/16                                                |
|                                                                   |
|  Public Subnets:                                                  |
|    [ALB] ──HTTPS──> Internet                                     |
|                                                                   |
|  Private Subnets:                                                 |
|    [ECS Fargate Tasks] <── ALB                                   |
|      NestJS App (Unit 0 + 1 + 2 modules)                        |
|        |                                                          |
|        +──> [RDS PostgreSQL 16] (existing)                       |
|        +──> [S3 Bucket] (file storage — deferred)                |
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
    Public Subnets: ALB (HTTPS)
    Private Subnets: ECS Fargate → RDS + S3 (deferred)
  Secrets Manager, CloudWatch Logs, ECR
```

---

## Security Compliance

| SECURITY Rule | Status | Control |
|---|---|---|
| SECURITY-01 | Compliant | RDS encryption + TLS (Unit 0); local uploads unencrypted (dev only, S3 SSE deferred) |
| SECURITY-05 | Compliant | Multer fileFilter validates MIME types; DTO validation on all endpoints; Swagger documents schemas |
| SECURITY-07 | Compliant (Unit 0) | VPC private subnets unchanged |
| SECURITY-08 | Compliant | Ownership checks on drafts/files; role-based access on all endpoints |
| SECURITY-09 | Compliant | .env + uploads/ gitignored; filename sanitization; no directory listing |
| SECURITY-10 | Compliant | No new Docker images; all deps pinned |
| SECURITY-12 | Compliant (local) | Credentials in .env; production Secrets Manager deferred |
| SECURITY-14 | Deferred | Logs to stdout; CloudWatch deferred |
| SECURITY-15 | Compliant | Temp file cleanup on errors; atomic cron transaction |
