# Logical Components — Unit 0: Database Foundation

## Component Architecture

```
+------------------------------------------------------------------+
|                        AppModule                                  |
|                                                                   |
|  +--------------------+  +--------------------+  +--------------+ |
|  |   CommonModule     |  |   PrismaModule     |  |  HealthModule| |
|  |                    |  |                    |  |              | |
|  | - ExceptionFilter  |  | - PrismaService   |  | - Controller | |
|  | - LoggingIntercept |  |   (connect/disc)  |  | - Service    | |
|  | - ValidationPipe   |  |   (retry logic)   |  | - Indicators | |
|  | - TransformIntrcpt |  |   (onModuleInit)  |  |              | |
|  | - SecurityMiddlwr  |  |   (onModuleDestr) |  +--------------+ |
|  | - CorrelationIdMw  |  |                    |                   |
|  | - Interfaces       |  +--------------------+                   |
|  +--------------------+                                           |
|                                                                   |
|  +--------------------+                                           |
|  | ThrottlerModule    |                                           |
|  | (global config)    |                                           |
|  +--------------------+                                           |
+------------------------------------------------------------------+
```

### Text Alternative
```
AppModule
  +-- CommonModule (filters, interceptors, pipes, middleware, interfaces)
  +-- PrismaModule (database connection, lifecycle, retry)
  +-- HealthModule (health check endpoint, extensible indicators)
  +-- ThrottlerModule (rate limiting global config)
```

---

## Component Details

### 1. CommonModule

**Purpose**: Cross-cutting concerns shared by all modules.

**Exports**: All filters, interceptors, pipes, middleware, and interfaces.

| Component | Type | Responsibility |
|---|---|---|
| GlobalExceptionFilter | Exception Filter | Catch all exceptions, map to ApiErrorResponse, environment-aware detail |
| LoggingInterceptor | Interceptor | JSON lines request/response logging with correlation ID |
| TransformInterceptor | Interceptor | Wrap successful responses in ApiResponse\<T\> format |
| ValidationPipe | Pipe | Global DTO validation with class-validator |
| CorrelationIdMiddleware | Middleware | Generate CUID2 correlation ID per request, set X-Correlation-ID header |
| HttpSecurityMiddleware | Middleware | Helmet integration for HTTP security headers |

**Interfaces Exported**:

| Interface | Fields |
|---|---|
| ApiResponse\<T\> | `data: T`, `message: string`, `timestamp: string` |
| PaginatedResponse\<T\> | `data: T[]`, `meta: { total, page, limit, totalPages }` |
| ApiErrorResponse | `statusCode`, `error`, `message`, `timestamp`, `path` |

---

### 2. PrismaModule

**Purpose**: Database connection management with lifecycle hooks.

**Global**: Yes — registered as `@Global()` module so all other modules can inject PrismaService without importing PrismaModule.

| Component | Type | Responsibility |
|---|---|---|
| PrismaService | Service | Extends PrismaClient, manages connection lifecycle |

**PrismaService Lifecycle**:

| Hook | Behavior |
|---|---|
| onModuleInit | Connect to database with retry logic (5 attempts, exponential backoff) |
| onModuleDestroy | Disconnect from database (`$disconnect()`) |

**Logging Integration**:
- PrismaService configures Prisma logging: `log: ['query', 'info', 'warn', 'error']` in development, `log: ['warn', 'error']` in production
- Query logs include duration for performance monitoring

---

### 3. HealthModule

**Purpose**: Application health check with extensible indicator pattern.

| Component | Type | Responsibility |
|---|---|---|
| HealthController | Controller | `GET /health` — public endpoint, no auth required |
| HealthService | Service | Aggregates health indicators, returns overall status |
| HealthIndicator | Interface | Contract for pluggable health checks |
| DatabaseHealthIndicator | Indicator | Checks Prisma connectivity via `SELECT 1` |

**Extensible Pattern**:
```
HealthService
  |
  +-- indicators: HealthIndicator[]  (injected via DI)
  |
  +-- check(): HealthResult
        → Run all registered indicators
        → Aggregate: all pass = "ok", any fail = "degraded"
        → Return { status, checks: { [name]: status } }
```

**Unit 0 Indicators**: DatabaseHealthIndicator only.
**Future Units**: Can register additional indicators (e.g., Redis, S3, SES) by implementing HealthIndicator and providing via DI.

**Response Format**:
```json
{
  "status": "ok",
  "checks": {
    "database": { "status": "up", "duration": 5 }
  },
  "timestamp": "2026-04-23T12:00:00Z"
}
```

---

### 4. ThrottlerModule

**Purpose**: Global rate limiting configuration.

**Configuration**: Two named throttle profiles:
- `general`: 100 requests/minute/IP — default for all routes
- `auth`: 10 requests/minute/IP — applied to auth routes in Unit 1

**Scaffolding Only**: Module is registered and configured in Unit 0. Per-route `@Throttle()` and `@SkipThrottle()` decorators applied in Units 1–3.

---

## Docker Compose Service

### PostgreSQL Service Configuration

| Property | Value |
|---|---|
| Image | `postgres:16-alpine` |
| Container name | `ideation-portal-db` |
| Port mapping | `5432:5432` |
| Environment | `POSTGRES_USER`, `POSTGRES_PASSWORD`, `POSTGRES_DB` from `.env` |
| Volume | `pgdata:/var/lib/postgresql/data` (named volume, persistent) |
| Health check | `pg_isready -U $POSTGRES_USER -d $POSTGRES_DB` |
| Health check interval | 10s, timeout 5s, retries 5 |
| Restart policy | `unless-stopped` |

---

## Environment Configuration Pattern

### Pattern: Validated Configuration via @nestjs/config

**Loading**:
- `ConfigModule.forRoot({ isGlobal: true })` in AppModule
- Reads from `.env` file in development
- Reads from environment variables in production (ECS task definition)

**Validation**:
- Use `Joi` schema or `class-validator` to validate all required env vars at startup
- Missing or invalid env vars cause immediate startup failure with descriptive error

**Required Variables** (validated at startup):

| Variable | Validation |
|---|---|
| DATABASE_URL | Required, must be valid PostgreSQL connection string |
| PORT | Optional, default 3000, must be number |
| NODE_ENV | Optional, default "development", must be one of: development, staging, production |
| SESSION_EXPIRY_HOURS | Optional, default 8, must be positive number |
| CORS_ORIGIN | Optional, default "http://localhost:5173" |
| RATE_LIMIT_GENERAL | Optional, default 100, must be positive number |
| RATE_LIMIT_AUTH | Optional, default 10, must be positive number |

---

## Module Dependency Graph

```
AppModule
  imports:
    - ConfigModule.forRoot({ isGlobal: true })
    - ThrottlerModule.forRoot([...])
    - PrismaModule  (global)
    - CommonModule
    - HealthModule
```

**No circular dependencies.** PrismaModule is global, so HealthModule can inject PrismaService without importing PrismaModule directly.
