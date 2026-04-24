# Business Logic Model — Unit 0: Database Foundation

## Overview
Unit 0 establishes the data layer and project scaffolding. Business logic in this unit is limited to schema design decisions, seed data, and project infrastructure. The core application logic lives in Units 1–3.

---

## 1. Score Mapping Logic

### Categorical-to-Numeric Mapping
```
ScoreValue.LOW    → 1
ScoreValue.MEDIUM → 2
ScoreValue.HIGH   → 3
```

**Storage**: Both enum and numeric values stored per evaluation row (denormalized).

**Rationale**: Enum values provide readable display. Numeric values enable efficient SQL aggregation (`AVG`, `SUM`) without runtime conversion.

**Composite Score Calculation** (used in Units 3+):
```
compositeScore = (AVG(feasibilityNumeric) + AVG(impactNumeric) + AVG(innovationNumeric)) / 3
```

---

## 2. Seed Data Logic

### Pre-Seeded Admin Account
- **Email**: `admin@carconnect.com.ec`
- **Password**: `ChangeMe123!` (bcrypt-hashed before insertion)
- **Role**: ADMIN
- **requiresPasswordChange**: true (forced change on first login)
- **active**: true

### Seed Script Behavior
- Idempotent: checks if admin user exists by email before inserting
- If admin already exists: skip (no error, no duplicate)
- If admin does not exist: create with hashed default password
- Triggered via `package.json` script: `npm run db:seed` (or `prisma db seed`)

---

## 3. Soft Delete Logic

### Applicable Entities: User, Category

**Two-Level Deactivation for User**:
- `active = false`: Admin-deactivated. User cannot log in. Reversible by admin setting `active = true`.
- `deletedAt = <timestamp>`: Soft-deleted. Permanently excluded from all queries. Not reversible through normal operations.

**Single-Level for Category**:
- `active = false`: Deactivated. Not shown in idea submission dropdowns. Existing ideas retain the category reference.
- `deletedAt = <timestamp>`: Soft-deleted. Excluded from all queries.

**Query Pattern**: All list queries must filter `WHERE deletedAt IS NULL` by default. Deactivated items (`active = false`) may still appear in admin views.

---

## 4. Session Management Logic

### Session Lifecycle
- **Creation**: On successful login, create session row with unique token and expiry timestamp
- **Validation**: On each authenticated request, look up session by token, verify `expiresAt > now()`
- **Invalidation (single)**: Delete session row on logout
- **Invalidation (bulk)**: Delete all sessions for a userId on deactivation or role change
- **Cleanup**: Expired sessions can be purged periodically (cron or on-demand)

### Session Token
- Cryptographically random string (e.g., `crypto.randomBytes(32).toString('hex')`)
- Stored as unique indexed column for fast lookup

---

## 5. Campaign Phase Transition Logic

### Transition Rules
```
DRAFT → ACTIVE        (when current time >= activeStartDate)
ACTIVE → EVALUATION   (when current time >= evaluationStartDate)
EVALUATION → CLOSED   (when current time >= closedDate)
```

### Transition Audit
Every transition creates a `CampaignPhaseHistory` record:
- `fromPhase`: previous phase
- `toPhase`: new phase
- `transitionedAt`: timestamp of transition

### Side Effects on CLOSED
When a campaign transitions to CLOSED:
1. Identify top 3 ideas by composite score (tiebreaker: evaluation count)
2. Create Recognition entries with GOLD, SILVER, BRONZE badges
3. Trigger recognition email notifications

---

## 6. Docker Compose Configuration

### PostgreSQL Service
- Image: `postgres:16-alpine`
- Port: `5432` (mapped to host)
- Database name: configurable via env var (`POSTGRES_DB`)
- Username/password: configurable via env vars
- Volume: persistent data volume for local development
- Health check: `pg_isready`

---

## 7. Environment Variable Schema

| Variable | Purpose | Example |
|---|---|---|
| DATABASE_URL | Prisma connection string | `postgresql://user:pass@localhost:5432/ideation_portal` |
| POSTGRES_USER | Docker Compose DB user | `ideation_user` |
| POSTGRES_PASSWORD | Docker Compose DB password | `ideation_pass` |
| POSTGRES_DB | Docker Compose DB name | `ideation_portal` |
| SESSION_SECRET | Session token signing (if needed) | `<random-64-char-hex>` |
| SESSION_EXPIRY_HOURS | Session TTL in hours | `24` |
| ADMIN_SEED_EMAIL | Seed admin email | `admin@carconnect.com.ec` |
| ADMIN_SEED_PASSWORD | Seed admin default password | `ChangeMe123!` |
| PORT | NestJS server port | `3000` |
| NODE_ENV | Environment | `development` |

---

## 8. NestJS Project Scaffolding

### CommonModule Contents (Unit 0 scope)
- **GlobalExceptionFilter**: Catches all unhandled exceptions, returns `ApiErrorResponse` format
- **ValidationPipe**: Global input validation using `class-validator` decorators
- **LoggingInterceptor**: Structured request/response logging with correlation IDs
- **TransformInterceptor**: Wraps all responses in `ApiResponse<T>` format
- **HttpSecurityMiddleware**: Helmet integration for HTTP security headers

### Module Structure
```
backend/
  src/
    app.module.ts          # Root module
    main.ts                # Bootstrap with global pipes, filters, interceptors
    common/
      filters/
        global-exception.filter.ts
      interceptors/
        logging.interceptor.ts
        transform.interceptor.ts
      pipes/
        validation.pipe.ts
      middleware/
        security.middleware.ts
      interfaces/
        api-response.interface.ts
        paginated-response.interface.ts
        api-error-response.interface.ts
      common.module.ts
  prisma/
    schema.prisma
    seed.ts
  docker-compose.yml
  .env.example
  package.json
```

**Note**: RBAC guards, rate limiting, and WebSocket auth are delivered in Unit 1 as they depend on AuthModule.
