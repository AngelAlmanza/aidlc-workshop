# Infrastructure Design — Unit 2: Campaigns, Ideas, Categories

## Overview

Unit 2 continues the local-only development pattern from Unit 1. No new AWS infrastructure is added. The primary infrastructure addition is local file storage for idea attachments (uploads/ directory on the host). Production file storage (S3) is deferred entirely.

Swagger/OpenAPI documentation is updated to include file upload endpoints with multipart/form-data schema.

---

## 1. Local File Storage Infrastructure

### uploads/ Directory

| Property | Value |
|---|---|
| Location | `backend/uploads/` (relative to backend root) |
| Strategy | Host directory only (Q1: A) — NestJS runs on host |
| Git | Added to `.gitignore` — not committed to version control |
| Creation | FileStorageModule creates on startup via `mkdirSync({ recursive: true })` |
| Structure | `uploads/{ideaId}/{uuid}-{sanitizedFilename}` |
| Permissions | Default OS permissions (read/write for current user) |

### .gitignore Addition
```
# File uploads (local storage)
uploads/
```

### No Docker Compose Changes
The uploads/ directory is a regular host directory. No Docker volume mapping needed since NestJS runs directly on the host (not in a container) during development.

---

## 2. Environment Configuration (.env)

### Updated .env.example (Unit 2 Additions)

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

# ── File Storage (Unit 2 — NEW) ──
UPLOAD_DIR=./uploads
MAX_FILE_SIZE_MB=10
MAX_FILES_PER_IDEA=10

# ── Campaign Cron (Unit 2 — NEW) ──
CAMPAIGN_TRANSITION_CRON=*/5 * * * *
```

### Environment Variable Validation (Unit 2 Additions)

Added to the existing startup validation schema:

| Variable | Type | Default | Validation |
|---|---|---|---|
| UPLOAD_DIR | string | ./uploads | Required, must be a writable path |
| MAX_FILE_SIZE_MB | number | 10 | Optional, must be positive number |
| MAX_FILES_PER_IDEA | number | 10 | Optional, must be positive number |
| CAMPAIGN_TRANSITION_CRON | string | */5 * * * * | Optional, must be valid cron expression |

---

## 3. Prisma Migration Strategy

### New Migration for Unit 2

Unit 2 requires a Prisma schema migration to add:
1. `Campaign.maxIdeasPerEmployee` column (Int, default: 1)

**Migration command**:
```bash
npx prisma migrate dev --name add-campaign-max-ideas-per-employee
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
```

**Impact**: Existing Campaign rows (if any) receive default value 1. No data loss.

---

## 4. Swagger/OpenAPI Documentation

### File Upload Endpoint Documentation (Q3: A)

Unit 2 adds Swagger decorators for file upload endpoints using NestJS Swagger module:

```typescript
@Post('upload')
@ApiConsumes('multipart/form-data')
@ApiBody({
  schema: {
    type: 'object',
    properties: {
      file: { type: 'string', format: 'binary' },
      ideaId: { type: 'string' },
    },
    required: ['file', 'ideaId'],
  },
})
@ApiResponse({ status: 201, description: 'File uploaded successfully' })
@ApiResponse({ status: 400, description: 'Invalid file type or size' })
@ApiResponse({ status: 413, description: 'File too large' })
uploadFile(...) { ... }
```

### Swagger Tags for Unit 2
- `Campaigns` — campaign CRUD endpoints
- `Ideas` — idea submission and draft endpoints
- `Files` — file upload, download, delete endpoints

### Swagger Dependencies
`@nestjs/swagger` is already installed from Unit 1 (Swagger setup was added during Unit 1 code generation). No new dependencies needed.

---

## 5. Local Development Startup Sequence (Updated)

```
1. Copy .env.example → .env (if not already done)
2. docker compose up -d              → Start PostgreSQL container
3. npm install                       → Install dependencies (if new)
4. npx prisma generate               → Regenerate Prisma Client
5. npx prisma migrate dev            → Run migrations (includes Unit 2 migration)
6. npm run db:seed                   → Seed admin account (idempotent)
7. npm run start:dev                 → Start NestJS in watch mode
                                       → FileStorageModule creates uploads/ on startup
```

No new manual steps. The uploads/ directory is created automatically by FileStorageModule on application startup.

---

## 6. Deferred Infrastructure Decisions

| Component | Status | Notes |
|---|---|---|
| S3 bucket (file storage) | Deferred entirely (Q2: B) | Local storage for now, S3 migration later |
| S3 CDK stack | Deferred | Will be created when S3 is needed |
| ECS Fargate (compute) | Deferred (Unit 1) | Unchanged |
| ALB (load balancer) | Deferred (Unit 1) | Unchanged |
| ECR (container registry) | Deferred (Unit 1) | Unchanged |
| CloudWatch Logs | Deferred (Unit 1) | Unchanged |
| CloudWatch Alarms | Deferred (Unit 1) | Unchanged |

### Future S3 Migration Path
When production file storage is needed:
1. Create S3 bucket via CDK (encryption, lifecycle rules, CORS)
2. Replace `fs` operations in FileStorageService with AWS S3 SDK calls
3. The `s3Key` field in the File model already stores the relative path — becomes the actual S3 key
4. No changes to File model, controllers, or DTOs

---

## 7. Docker Compose (No Changes)

Unit 2 does not modify Docker Compose. The existing PostgreSQL service from Unit 0 is sufficient.

```yaml
# docker-compose.yml (unchanged from Unit 0)
services:
  db:
    image: postgres:16-alpine
    container_name: ideation-portal-db
    ports:
      - "${POSTGRES_PORT:-5432}:5432"
    environment:
      POSTGRES_USER: ${POSTGRES_USER}
      POSTGRES_PASSWORD: ${POSTGRES_PASSWORD}
      POSTGRES_DB: ${POSTGRES_DB}
    volumes:
      - pgdata:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U ${POSTGRES_USER} -d ${POSTGRES_DB}"]
      interval: 10s
      timeout: 5s
      retries: 5
    restart: unless-stopped

volumes:
  pgdata:
```

---

## 8. Security Compliance (Infrastructure)

| SECURITY Rule | Status | Notes |
|---|---|---|
| SECURITY-01 | Compliant (Unit 0) | RDS encryption + TLS; local uploads not encrypted (dev only) |
| SECURITY-06 | N/A | No new IAM policies |
| SECURITY-07 | Compliant (Unit 0) | VPC private subnets unchanged |
| SECURITY-09 | Compliant | .env gitignored; uploads/ gitignored; no credentials in source |
| SECURITY-10 | Compliant | No new Docker images; all deps pinned |
| SECURITY-12 | Compliant (local) | Credentials in .env; production Secrets Manager deferred |
| SECURITY-14 | Deferred | Logs to stdout locally; CloudWatch deferred |

---

## 9. Cost Impact

Unit 2 adds no AWS infrastructure costs. All development is local.

| Resource | Cost |
|---|---|
| Unit 0 infrastructure (VPC, RDS, NAT, Secrets Manager) | ~$48/month (or ~$0.40 with free tier) |
| Unit 1 additions | $0 (local only) |
| Unit 2 additions | $0 (local only) |
| **Total** | **~$48/month** (unchanged) |
