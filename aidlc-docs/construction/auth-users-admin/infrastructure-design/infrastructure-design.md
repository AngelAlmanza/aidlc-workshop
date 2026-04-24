# Infrastructure Design — Unit 1: Auth, Users, Admin

## Overview

Unit 1 defers all production AWS infrastructure (ECS Fargate, ALB, ECR, ACM, CloudWatch). The application runs locally using Docker Compose (PostgreSQL from Unit 0) and the NestJS dev server. All configuration is managed via `.env` file.

Production compute, networking, container registry, HTTPS, secrets management, and logging infrastructure will be designed in a future unit or iteration.

---

## 1. Local Development Infrastructure

### Docker Compose (No Changes from Unit 0)

Unit 1 does not add new Docker Compose services. The existing PostgreSQL container from Unit 0 is sufficient. The NestJS application runs directly on the host via `npm run start:dev`.

**Existing service**: `db` (PostgreSQL 16-alpine, port 5432, named volume `pgdata`)

### Dockerfile (New — For Local Build Verification)

A Dockerfile is introduced for the NestJS backend to enable local container builds and future production deployment. This is not used in the default dev workflow but ensures the application is containerizable.

**File**: `backend/Dockerfile`

```dockerfile
FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npx prisma generate
RUN npm run build

FROM node:20-alpine AS runner
WORKDIR /app
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/package*.json ./
COPY --from=builder /app/prisma ./prisma
EXPOSE 3000
CMD ["node", "dist/main"]
```

**Image pinning**: `node:20-alpine` — specific major version, no `latest` tag (SECURITY-10).

**Multi-stage build**: Builder stage installs dependencies and compiles TypeScript. Runner stage contains only production artifacts — smaller image, no dev dependencies.

---

## 2. Environment Configuration (.env)

### Updated .env.example

All Unit 1 configuration is managed via `.env` file. No Secrets Manager, no ECS task environment — local only.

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

# ── Auth (Unit 1 — NEW) ──
BCRYPT_SALT_ROUNDS=10
MAX_LOGIN_ATTEMPTS=5
DEFAULT_USER_PASSWORD=ChangeMe123!
SESSION_CLEANUP_CRON=0 * * * *
```

### Environment Variable Validation (Unit 1 Additions)

Added to the existing Joi/class-validator startup validation schema:

| Variable | Type | Default | Validation |
|---|---|---|---|
| BCRYPT_SALT_ROUNDS | number | 10 | Required, min 4, max 31 |
| MAX_LOGIN_ATTEMPTS | number | 5 | Required, min 1, max 100 |
| DEFAULT_USER_PASSWORD | string | ChangeMe123! | Required, min 8 characters |
| SESSION_CLEANUP_CRON | string | 0 * * * * | Required, valid cron expression |

---

## 3. Prisma Migration Strategy

### New Migration for Unit 1

Unit 1 requires a Prisma schema migration to add:
1. `LoginAttempt` model (new table)
2. `Category.campaignId` optional FK (new column + relation)

**Migration command**:
```bash
npx prisma migrate dev --name add-login-attempt-and-category-campaign
```

**Migration sequence**:
```
Unit 0 migration (initial schema — 11 models, 5 enums)
  |
  v
Unit 1 migration (add LoginAttempt model + Category.campaignId)
```

**Seed script**: No changes to the existing seed script. The admin seed account is unchanged. New users are created via the API (POST /users) by the admin.

---

## 4. Local Development Startup Sequence (Updated)

```
1. Copy .env.example → .env (if not already done)
2. docker compose up -d              → Start PostgreSQL container
3. npm install                       → Install dependencies (if new)
4. npx prisma generate               → Regenerate Prisma Client
5. npx prisma migrate dev            → Run migrations (includes Unit 1 migration)
6. npm run db:seed                   → Seed admin account (idempotent)
7. npm run start:dev                 → Start NestJS in watch mode
```

Steps 1-3 are only needed on first setup or after dependency changes. Steps 4-5 are needed after schema changes. Step 7 is the daily dev workflow.

---

## 5. Deferred Infrastructure Decisions

| Component | Status | Deferred To |
|---|---|---|
| ECS Fargate (compute) | Deferred | Future unit or iteration |
| ALB (load balancer) | Deferred | Future unit (requires ECS) |
| ECR (container registry) | Deferred | Future unit (requires ECS) |
| ACM (HTTPS certificate) | Deferred | Future unit (requires ALB) |
| Secrets Manager (auth config) | Deferred | Future unit (currently .env) |
| CloudWatch Logs | Deferred | Future unit (currently stdout) |
| CloudWatch Alarms | Deferred | Future unit (requires CloudWatch Logs) |

### Rationale
The application is in active development with < 100 users. Local development is the primary environment. Production deployment infrastructure will be designed when the application is feature-complete and ready for staging/production.

### What's Already in Place (from Unit 0)
- VPC with public/private subnets (VpcStack)
- RDS PostgreSQL in private subnet (DatabaseStack)
- Secrets Manager for DATABASE_URL
- CDK project structure ready for new stacks

---

## 6. Security Compliance (Infrastructure)

| SECURITY Rule | Status | Notes |
|---|---|---|
| SECURITY-01 | Compliant (Unit 0) | RDS encryption + TLS enforced |
| SECURITY-06 | N/A | No new IAM policies in Unit 1 |
| SECURITY-07 | Compliant (Unit 0) | VPC private subnets, no public DB access |
| SECURITY-09 | Compliant | No default credentials in source code; .env file is gitignored |
| SECURITY-10 | Compliant | Dockerfile uses pinned node:20-alpine, no latest tags |
| SECURITY-12 | Compliant (local) | Credentials in .env (gitignored), production Secrets Manager deferred |
| SECURITY-14 | Deferred | CloudWatch logging/alerting deferred with production compute |

---

## 7. No Additional CDK Stacks for Unit 1

Since all production infrastructure is deferred, no new CDK stacks are created in Unit 1. The existing CDK project from Unit 0 remains unchanged:

```
infra/
  bin/infra.ts           # CDK app entry point (unchanged)
  lib/
    vpc-stack.ts         # VPC (unchanged)
    database-stack.ts    # RDS + Secrets Manager (unchanged)
```

Future stacks (ComputeStack, StorageStack, etc.) will be added when production deployment is designed.

---

## 8. Cost Impact

Unit 1 adds no AWS infrastructure costs. All development is local.

| Resource | Cost |
|---|---|
| Unit 0 infrastructure (VPC, RDS, NAT, Secrets Manager) | ~$48/month (or ~$0.40 with free tier) |
| Unit 1 additions | $0 (local only) |
| **Total** | **~$48/month** (unchanged) |
