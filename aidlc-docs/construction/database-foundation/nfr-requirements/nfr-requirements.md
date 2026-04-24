# NFR Requirements — Unit 0: Database Foundation

## 1. Security Requirements

### SECURITY-01: Encryption at Rest and in Transit
**Status**: Applicable
- PostgreSQL Docker container must enforce TLS connections (`sslmode=require` in connection string)
- Production RDS instance: storage encryption enabled, enforce SSL
- Prisma `DATABASE_URL` must use `sslmode=require` for non-local environments
- Local dev: TLS optional (Docker container on localhost)

### SECURITY-03: Application-Level Logging
**Status**: Applicable
- LoggingInterceptor outputs JSON lines format (one JSON object per log entry)
- Every log entry includes: `timestamp`, `correlationId`, `level`, `message`, `method`, `url`, `statusCode`, `duration`
- Sensitive fields excluded from logs: `passwordHash`, `token`, `sessionToken`, `authorization` headers
- PII fields excluded: raw email addresses in debug logs (log user IDs instead)
- Log output directed to stdout (CloudWatch-compatible for ECS deployment)

### SECURITY-04: HTTP Security Headers
**Status**: Applicable
- HttpSecurityMiddleware integrates Helmet with the following configuration:
  - `Content-Security-Policy`: `default-src 'self'`
  - `Strict-Transport-Security`: `max-age=31536000; includeSubDomains`
  - `X-Content-Type-Options`: `nosniff`
  - `X-Frame-Options`: `DENY`
  - `Referrer-Policy`: `strict-origin-when-cross-origin`

### SECURITY-05: Input Validation
**Status**: Applicable
- Global ValidationPipe configured with `class-validator` and `class-transformer`
- Configuration: `whitelist: true` (strip unknown properties), `forbidNonWhitelisted: true` (reject unknown properties), `transform: true`
- All DTOs use `class-validator` decorators for type, length, and format validation
- Request body size limit: 1MB default (configurable)

### SECURITY-08: Application-Level Access Control
**Status**: Partially Applicable (scaffolding only)
- CORS configuration prepared in `main.ts`: restrict to explicit origins (configurable via `CORS_ORIGIN` env var)
- No wildcard `*` on authenticated endpoints
- Deny-by-default route protection deferred to Unit 1 (AuthModule guards)

### SECURITY-09: Security Hardening
**Status**: Applicable
- GlobalExceptionFilter: production responses return generic messages only (no stack traces, no internal paths, no framework versions)
- Development mode: full stack traces and internal details included (controlled by `NODE_ENV`)
- No default credentials in source code — seed admin password provided via env var or hardcoded only in seed script (not in application runtime)
- Docker image uses specific PostgreSQL version tag (no `latest`)

### SECURITY-10: Software Supply Chain
**Status**: Applicable
- `package-lock.json` committed to version control
- All dependencies use exact versions in `package.json`
- Docker Compose uses pinned PostgreSQL image: `postgres:16-alpine` (specific tag)
- No `latest` tags in any Docker or CI configuration

### SECURITY-11: Secure Design Principles
**Status**: Applicable
- Security-critical logic isolated in dedicated modules: AuthModule (Unit 1), CommonModule guards/filters (Unit 0 scaffolding)
- Rate limiting prepared: 100 req/min general endpoints, 10 req/min auth endpoints
- Rate limiting middleware scaffolded in CommonModule, activated per-route in later units

### SECURITY-12: Authentication and Credential Management
**Status**: Partially Applicable (schema + scaffolding)
- Session model includes `expiresAt` field for server-side expiration (8-hour TTL)
- Session invalidation on logout: delete session row
- Bulk session invalidation: delete all sessions for userId (on deactivation/role change)
- Password hashing: bcrypt with cost factor >= 10 (enforced in Unit 1, schema stores `passwordHash`)
- No hardcoded credentials in application code — seed script uses env vars or explicit seed-only values

### SECURITY-15: Exception Handling and Fail-Safe Defaults
**Status**: Applicable
- GlobalExceptionFilter catches all unhandled exceptions at application entry point
- Returns `ApiErrorResponse` format with generic message in production
- Logs full error details server-side (per SECURITY-03)
- Prisma client errors caught and mapped to appropriate HTTP status codes
- Database connection failures result in 503 Service Unavailable (fail closed)
- Graceful shutdown: close Prisma client and active connections on SIGTERM/SIGINT

### Non-Applicable Security Rules for Unit 0
| Rule | Status | Rationale |
|---|---|---|
| SECURITY-02 | N/A | No load balancers, API gateways, or CDNs in Unit 0 (infrastructure in Unit Infrastructure Design) |
| SECURITY-06 | N/A | No IAM policies in Unit 0 (AWS infrastructure in Infrastructure Design stage) |
| SECURITY-07 | N/A | No network configuration in Unit 0 (AWS infrastructure in Infrastructure Design stage) |
| SECURITY-13 | N/A | No deserialization of untrusted data, no CDN resources, no CI/CD pipeline in Unit 0 |
| SECURITY-14 | N/A | Alerting and monitoring configured at infrastructure level (Infrastructure Design stage) |

---

## 2. Performance Requirements

### Database Indexing Strategy
- All foreign keys indexed by default (Prisma auto-indexes `@relation` fields)
- Additional indexes defined in domain-entities.md:
  - `User`: unique on `email`, index on `role`, index on `active`
  - `Session`: unique on `token`, index on `userId`, index on `expiresAt`
  - `Campaign`: index on `phase`, composite index on transition dates
  - `Idea`: composite index on `(campaignId, status)`, individual indexes on `submitterId`, `categoryId`
  - `Evaluation`: unique composite on `(ideaId, evaluatorId)`
  - `Comment`: index on `createdAt` for chronological listing
  - `Recognition`: unique composite on `(campaignId, badge)`
- Target: all indexed queries under 50ms for datasets up to 10,000 rows per table

### Connection Pooling
- Use Prisma default pool size (auto-calculated based on CPU cores)
- Connection string parameter `connection_limit` left unset for local dev
- Production tuning deferred to Infrastructure Design (RDS connection limits)

### Response Time Targets
- Database query execution: < 50ms for indexed queries
- API response time (including serialization): < 500ms (per NFR-01)
- Seed script execution: < 10 seconds

---

## 3. Reliability Requirements

### Error Handling Patterns
- **GlobalExceptionFilter** hierarchy:
  1. `HttpException` (NestJS) → return status code and message from exception
  2. `PrismaClientKnownRequestError` → map to appropriate HTTP status (e.g., P2002 unique constraint → 409 Conflict, P2025 not found → 404)
  3. `PrismaClientValidationError` → 400 Bad Request
  4. All other errors → 500 Internal Server Error with generic message
- All errors logged with correlation ID before response

### Database Health Check
- Health check endpoint: `GET /health` (public, no auth required)
- Checks: Prisma `$queryRaw('SELECT 1')` to verify database connectivity
- Returns: `{ status: 'ok', database: 'connected' }` or `{ status: 'error', database: 'disconnected' }`
- Used by Docker Compose health check and future ECS health checks

### Graceful Shutdown
- On `SIGTERM` / `SIGINT`:
  1. Stop accepting new requests
  2. Wait for in-flight requests to complete (timeout: 10 seconds)
  3. Disconnect Prisma client (`prisma.$disconnect()`)
  4. Exit process
- NestJS `enableShutdownHooks()` activated in `main.ts`

---

## 4. Maintainability Requirements

### Code Quality
- TypeScript strict mode enabled (`strict: true` in `tsconfig.json`)
- ESLint with NestJS recommended rules
- Prettier for code formatting
- All Prisma models generate TypeScript types automatically

### Documentation
- `.env.example` with all required environment variables and descriptions
- `README.md` in `backend/` with setup instructions
- Prisma schema includes comments on complex fields and relationships
