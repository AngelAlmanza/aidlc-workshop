# Code Generation Plan — Unit 0: Database Foundation

## Unit Context

- **Unit**: Unit 0 — Database Foundation
- **Project Type**: Greenfield
- **Code Location**: Workspace root (`backend/` for NestJS, `infra/` for CDK)
- **Stories**: No user stories directly assigned (foundational unit)
- **Dependencies**: None (this is the first unit)
- **Dependents**: Unit 1, Unit 2, Unit 3 depend on schema + scaffolding

## Unit Deliverables
1. NestJS project with CommonModule, PrismaModule, HealthModule
2. Complete Prisma schema with all entities and enums
3. Initial migration
4. Seed script for admin account
5. Docker Compose for PostgreSQL
6. AWS CDK infrastructure (VpcStack, DatabaseStack)
7. Environment configuration and documentation

---

## Code Generation Steps

### Step 1: Backend Project Scaffolding
- [x] Initialize NestJS project in `backend/` with TypeScript strict mode
- [x] Configure `tsconfig.json` with strict settings
- [x] Configure `package.json` with all scripts (start:dev, build, lint, format, db:migrate, db:seed, etc.)
- [x] Install all dependencies: @nestjs/core, @nestjs/config, @nestjs/throttler, @nestjs/platform-express, prisma, @prisma/client, helmet, class-validator, class-transformer, nestjs-pino, pino, pino-pretty, bcrypt
- [x] Install dev dependencies: @types/bcrypt, @types/node, typescript, eslint, prettier, ts-node
- [x] Create `.env.example` with all environment variables
- [x] Create `.gitignore` for backend

### Step 2: Docker Compose Configuration
- [x] Create `backend/docker-compose.yml` with PostgreSQL 16-alpine service
- [x] Configure named volume, health check, port mapping, environment variables from .env

### Step 3: Prisma Schema — Enums and Models
- [x] Create `backend/prisma/schema.prisma` with datasource and generator config
- [x] Define enums: Role, CampaignPhase, IdeaStatus, ScoreValue, BadgeType
- [x] Define User model with all fields, indexes, soft delete (deletedAt)
- [x] Define Session model with token, expiry, userId FK
- [x] Define Campaign model with phase dates, createdById FK
- [x] Define CampaignPhaseHistory model with fromPhase, toPhase, campaignId FK
- [x] Define Category model with soft delete (deletedAt)
- [x] Define Idea model with all fields, submitterId/campaignId/categoryId FKs, composite index
- [x] Define File model with ideaId FK, s3Key unique
- [x] Define Evaluation model with denormalized scores (enum + numeric), unique composite (ideaId, evaluatorId)
- [x] Define Comment model with ideaId/authorId FKs
- [x] Define Recognition model with unique composite (campaignId, badge)
- [x] Define all relationships (@relation) with onDelete cascade/restrict per business rules

### Step 4: Seed Script
- [x] Create `backend/prisma/seed.ts`
- [x] Implement idempotent admin account creation (check by email, skip if exists)
- [x] Hash default password with bcrypt (cost factor 10)
- [x] Use env vars for admin email/password with fallback defaults
- [x] Configure prisma seed in `package.json`

### Step 5: Common Interfaces
- [x] Create `backend/src/common/interfaces/api-response.interface.ts` — ApiResponse\<T\>
- [x] Create `backend/src/common/interfaces/paginated-response.interface.ts` — PaginatedResponse\<T\>
- [x] Create `backend/src/common/interfaces/api-error-response.interface.ts` — ApiErrorResponse
- [x] Create `backend/src/common/interfaces/index.ts` — barrel export

### Step 6: PrismaModule
- [x] Create `backend/src/prisma/prisma.service.ts` — extends PrismaClient, onModuleInit (connect with retry), onModuleDestroy (disconnect)
- [x] Create `backend/src/prisma/prisma.module.ts` — @Global() module exporting PrismaService

### Step 7: CommonModule — Filters
- [x] Create `backend/src/common/filters/global-exception.filter.ts` — catch all exceptions, Prisma error mapping (P2002→409, P2025→404, P2003→400), environment-aware detail

### Step 8: CommonModule — Interceptors
- [x] Create `backend/src/common/interceptors/logging.interceptor.ts` — JSON lines request/response logging with correlation ID, PII redaction
- [x] Create `backend/src/common/interceptors/transform.interceptor.ts` — wrap responses in ApiResponse\<T\>

### Step 9: CommonModule — Middleware
- [x] Create `backend/src/common/middleware/correlation-id.middleware.ts` — generate UUID per request, set X-Correlation-ID header
- [x] Create `backend/src/common/middleware/security.middleware.ts` — Helmet integration with CSP, HSTS, X-Frame-Options, Referrer-Policy

### Step 10: CommonModule — Pipes and Module Definition
- [x] Create `backend/src/common/pipes/validation.pipe.ts` — global ValidationPipe config (whitelist, forbidNonWhitelisted, transform)
- [x] Create `backend/src/common/common.module.ts` — register and export all components

### Step 11: HealthModule
- [x] Create `backend/src/health/interfaces/health-indicator.interface.ts` — HealthIndicator contract
- [x] Create `backend/src/health/indicators/database-health.indicator.ts` — Prisma SELECT 1 check
- [x] Create `backend/src/health/health.service.ts` — aggregate indicators
- [x] Create `backend/src/health/health.controller.ts` — GET /health (public, @SkipThrottle)
- [x] Create `backend/src/health/health.module.ts`

### Step 12: AppModule and Main Bootstrap
- [x] Create `backend/src/app.module.ts` — import ConfigModule, ThrottlerModule, PrismaModule, CommonModule, HealthModule
- [x] Create `backend/src/main.ts` — bootstrap with global pipes, filters, CORS, body limit (10MB), enableShutdownHooks, pino logger

### Step 13: Environment Validation
- [x] Create `backend/src/config/env.validation.ts` — Joi schema for all required env vars with defaults
- [x] Integrate with ConfigModule.forRoot() in AppModule

### Step 14: CDK Infrastructure Project
- [x] Initialize CDK project in `infra/` with TypeScript
- [x] Create `infra/bin/infra.ts` — CDK app entry point
- [x] Create `infra/lib/vpc-stack.ts` — VPC, 2 public + 2 private subnets, NAT Gateway, IGW
- [x] Create `infra/lib/database-stack.ts` — RDS db.t3.micro, security group, subnet group, Secrets Manager, parameter group (force SSL)
- [x] Create `infra/cdk.json` and `infra/tsconfig.json`

### Step 15: Unit Tests
- [x] Create `backend/test/common/filters/global-exception.filter.spec.ts`
- [x] Create `backend/test/common/interceptors/transform.interceptor.spec.ts`
- [x] Create `backend/test/common/middleware/correlation-id.middleware.spec.ts`
- [x] Create `backend/test/health/health.service.spec.ts`
- [x] Create `backend/test/health/health.controller.spec.ts`
- [x] Create `backend/test/prisma/prisma.service.spec.ts`

### Step 16: Documentation
- [x] Create `backend/README.md` — setup instructions, scripts, architecture overview
- [x] Create `aidlc-docs/construction/database-foundation/code/code-generation-summary.md` — summary of generated files

---

## File Inventory

| # | Path | Description |
|---|---|---|
| 1 | backend/package.json | Dependencies and scripts |
| 2 | backend/tsconfig.json | TypeScript strict config |
| 3 | backend/.env.example | Environment variable template |
| 4 | backend/.gitignore | Git ignore rules |
| 5 | backend/docker-compose.yml | PostgreSQL container |
| 6 | backend/prisma/schema.prisma | Complete database schema |
| 7 | backend/prisma/seed.ts | Admin account seed |
| 8 | backend/src/common/interfaces/api-response.interface.ts | ApiResponse\<T\> |
| 9 | backend/src/common/interfaces/paginated-response.interface.ts | PaginatedResponse\<T\> |
| 10 | backend/src/common/interfaces/api-error-response.interface.ts | ApiErrorResponse |
| 11 | backend/src/common/interfaces/index.ts | Barrel export |
| 12 | backend/src/prisma/prisma.service.ts | Prisma lifecycle + retry |
| 13 | backend/src/prisma/prisma.module.ts | Global Prisma module |
| 14 | backend/src/common/filters/global-exception.filter.ts | Exception filter |
| 15 | backend/src/common/interceptors/logging.interceptor.ts | JSON logging |
| 16 | backend/src/common/interceptors/transform.interceptor.ts | Response wrapper |
| 17 | backend/src/common/middleware/correlation-id.middleware.ts | Correlation ID |
| 18 | backend/src/common/middleware/security.middleware.ts | Helmet headers |
| 19 | backend/src/common/pipes/validation.pipe.ts | Validation config |
| 20 | backend/src/common/common.module.ts | CommonModule |
| 21 | backend/src/health/interfaces/health-indicator.interface.ts | Health indicator contract |
| 22 | backend/src/health/indicators/database-health.indicator.ts | DB health check |
| 23 | backend/src/health/health.service.ts | Health aggregator |
| 24 | backend/src/health/health.controller.ts | GET /health |
| 25 | backend/src/health/health.module.ts | HealthModule |
| 26 | backend/src/app.module.ts | Root module |
| 27 | backend/src/main.ts | Bootstrap |
| 28 | backend/src/config/env.validation.ts | Env validation schema |
| 29 | infra/bin/infra.ts | CDK entry point |
| 30 | infra/lib/vpc-stack.ts | VPC stack |
| 31 | infra/lib/database-stack.ts | Database stack |
| 32 | infra/cdk.json | CDK config |
| 33 | infra/tsconfig.json | CDK TypeScript config |
| 34 | infra/package.json | CDK dependencies |
| 35-40 | backend/test/... | Unit tests (6 files) |
| 41 | backend/README.md | Setup documentation |
| 42 | aidlc-docs/construction/database-foundation/code/code-generation-summary.md | Summary |
