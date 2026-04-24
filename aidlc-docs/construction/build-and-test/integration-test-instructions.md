# Integration Test Instructions — Unit 0: Database Foundation

## Purpose
Verify that the database layer, Prisma ORM, and NestJS scaffolding work together correctly with a real PostgreSQL instance.

## Setup Integration Test Environment

### 1. Start PostgreSQL

```bash
cd backend
docker compose up -d
```

Wait for healthy status:

```bash
docker compose ps
# Ensure ideation-portal-db is "healthy"
```

### 2. Run Migrations

```bash
npx prisma migrate dev --name init
```

## Integration Test Scenarios

### Scenario 1: Prisma Client Connectivity
- **Description**: Verify PrismaService connects to PostgreSQL and executes queries
- **Test Steps**:
  1. Start the NestJS application: `npm run start:dev`
  2. Call health endpoint: `curl http://localhost:3000/health`
  3. Verify response: `{ "status": "ok", "checks": { "database": { "status": "up" } } }`
- **Expected**: Database check returns `up` with duration < 100ms
- **Cleanup**: Stop the application (Ctrl+C)

### Scenario 2: Seed Script Execution
- **Description**: Verify the seed script creates the admin user correctly
- **Test Steps**:
  1. Run seed: `npm run db:seed`
  2. Open Prisma Studio: `npx prisma studio`
  3. Navigate to User table
  4. Verify admin user exists with email `admin@carconnect.com.ec`, role `ADMIN`, `requiresPasswordChange = true`
- **Expected**: One admin user present with correct fields
- **Cleanup**: Close Prisma Studio

### Scenario 3: Seed Script Idempotency
- **Description**: Verify running seed twice does not create duplicate admin
- **Test Steps**:
  1. Run seed: `npm run db:seed`
  2. Run seed again: `npm run db:seed`
  3. Check console output: should say `skipping seed`
  4. Verify only one admin user in database
- **Expected**: No duplicate, no error on second run

### Scenario 4: Schema Validation
- **Description**: Verify all Prisma models are correctly mapped to PostgreSQL tables
- **Test Steps**:
  1. Run: `npx prisma db pull` (introspect existing DB)
  2. Compare introspected schema with `prisma/schema.prisma`
  3. Verify all 11 tables exist: User, Session, Campaign, CampaignPhaseHistory, Category, Idea, File, Evaluation, Comment, Recognition
  4. Verify all 5 enum types exist: Role, CampaignPhase, IdeaStatus, ScoreValue, BadgeType
- **Expected**: All tables and enums present, columns match schema

### Scenario 5: Health Endpoint Under No Database
- **Description**: Verify health endpoint reports degraded when database is unavailable
- **Test Steps**:
  1. Stop PostgreSQL: `docker compose down`
  2. Start NestJS (it may fail to start due to connection retry exhaustion — this is expected)
  3. Alternative: start NestJS first, then stop PostgreSQL, then call `/health`
- **Expected**: Health endpoint returns `{ "status": "degraded", "checks": { "database": { "status": "down" } } }` or application fails to start after 5 retries

### Scenario 6: Global Exception Filter
- **Description**: Verify error responses follow ApiErrorResponse format
- **Test Steps**:
  1. Start the application: `npm run start:dev`
  2. Call a non-existent route: `curl http://localhost:3000/api/nonexistent`
  3. Verify response is JSON with `statusCode`, `error`, `message`, `timestamp`, `path`
- **Expected**: 404 response in ApiErrorResponse format

### Scenario 7: Security Headers
- **Description**: Verify Helmet security headers are present on responses
- **Test Steps**:
  1. Start the application: `npm run start:dev`
  2. Inspect response headers: `curl -I http://localhost:3000/health`
  3. Verify headers: `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`, `X-Correlation-ID: <uuid>`
- **Expected**: All security headers present

## Cleanup

```bash
docker compose down
```
