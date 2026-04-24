# NFR Design Patterns — Unit 0: Database Foundation

## 1. Global Exception Filter Pattern

### Pattern: Environment-Aware Error Response
Catches all unhandled exceptions and returns a standardized `ApiErrorResponse`.

### Behavior
```
Exception thrown
  |
  v
GlobalExceptionFilter.catch(exception)
  |
  +-- Is HttpException?
  |     Yes → extract status + message from exception
  |
  +-- Is PrismaClientKnownRequestError?
  |     +-- P2002 (unique constraint) → 409 Conflict
  |     +-- P2025 (record not found) → 404 Not Found
  |     +-- P2003 (FK constraint)    → 400 Bad Request
  |     +-- Other Prisma code        → 500 Internal Server Error
  |
  +-- Any other exception → 500 Internal Server Error
  |
  v
Build ApiErrorResponse:
  - statusCode: resolved HTTP status
  - error: HTTP status text (e.g., "Conflict", "Not Found")
  - message: (NODE_ENV === 'development') ? exception.message + stack : generic message
  - timestamp: ISO 8601
  - path: request.url
  |
  v
Log full error details (per SECURITY-03):
  - correlationId, statusCode, error class, message, stack trace
  - NEVER log to response in production
  |
  v
Return ApiErrorResponse to client
```

### Production vs Development
| Field | Development | Production |
|---|---|---|
| message | Actual exception message | Generic: "Internal server error" / "Resource not found" / etc. |
| stack | Included in log + response | Logged only, never in response |
| internal paths | Visible | Hidden |

---

## 2. Logging Interceptor Pattern

### Pattern: Structured JSON Request/Response Logging
Wraps every request with entry and exit log entries in JSON lines format.

### Log Entry Structure
```json
{
  "timestamp": "2026-04-23T12:00:00Z",
  "level": "info",
  "correlationId": "clxyz123abc",
  "method": "GET",
  "url": "/api/campaigns",
  "statusCode": 200,
  "duration": 45,
  "userId": "cluser456def",
  "userAgent": "Mozilla/5.0..."
}
```

### Correlation ID Flow
```
Incoming Request
  |
  v
CorrelationIdMiddleware
  → Generate CUID2 as correlationId
  → Attach to request object: request.correlationId
  → Set response header: X-Correlation-ID
  |
  v
LoggingInterceptor (pre-handler)
  → Log: { level: "info", correlationId, method, url, body: "[redacted if sensitive]" }
  |
  v
Route Handler executes
  |
  v
LoggingInterceptor (post-handler)
  → Log: { level: "info", correlationId, method, url, statusCode, duration }
  |
  v
Response sent to client
```

### PII Exclusion Rules
Fields automatically redacted from logs:
- `password`, `passwordHash`, `newPassword`, `currentPassword`
- `token`, `sessionToken`, `authorization`
- `email` in debug-level logs (use userId instead)

### Error Logging
- Errors logged at `error` level with full stack trace
- Correlation ID included in error logs for traceability
- Prisma query errors include the Prisma error code (e.g., P2002)

---

## 3. Validation Pipe Pattern

### Pattern: Global DTO Validation with class-validator
Applied globally in `main.ts`, validates all incoming request bodies against DTO decorators.

### Configuration
```
ValidationPipe({
  whitelist: true,              // Strip properties not in DTO
  forbidNonWhitelisted: true,   // Reject requests with unknown properties
  transform: true,              // Auto-transform payloads to DTO instances
  transformOptions: {
    enableImplicitConversion: true  // Convert string query params to typed values
  }
})
```

### Request Body Size
- Global limit: 10 MB (configured in `main.ts` via NestJS body parser options)
- File uploads bypass this limit (handled via presigned S3 URLs, not request body)

### Validation Error Response
When validation fails, returns 400 Bad Request with:
```json
{
  "statusCode": 400,
  "error": "Bad Request",
  "message": ["title must be shorter than 200 characters", "categoryId must be a string"],
  "timestamp": "2026-04-23T12:00:00Z",
  "path": "/api/ideas"
}
```

---

## 4. HTTP Security Headers Pattern

### Pattern: Helmet Middleware Integration
Applied globally via NestJS middleware.

### Helmet Configuration
```
helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],  // Required for inline styles
      imgSrc: ["'self'", "data:", "https:"],     // Allow S3 presigned image URLs
      connectSrc: ["'self'", "wss:"],            // WebSocket connections
    }
  },
  hsts: { maxAge: 31536000, includeSubDomains: true },
  frameguard: { action: 'deny' },
  referrerPolicy: { policy: 'strict-origin-when-cross-origin' }
})
```

**Note**: `styleSrc: 'unsafe-inline'` is documented as required for React inline styles. CSP will be tightened in production with nonce-based approach if needed.

---

## 5. Rate Limiting Pattern

### Pattern: Throttler Module Scaffolding
Configured globally in `AppModule`, with per-route overrides in later units.

### Default Configuration
```
ThrottlerModule.forRoot([
  {
    name: 'general',
    ttl: 60000,       // 1 minute window
    limit: 100        // 100 requests per minute per IP
  },
  {
    name: 'auth',
    ttl: 60000,       // 1 minute window
    limit: 10         // 10 requests per minute per IP
  }
])
```

### Override Pattern
- Default: `general` throttle applies to all routes
- Auth routes (Unit 1): decorated with `@Throttle({ auth: { ttl: 60000, limit: 10 } })`
- Public routes (health check): decorated with `@SkipThrottle()`

---

## 6. Graceful Shutdown Pattern

### Pattern: Ordered Resource Cleanup
```
SIGTERM / SIGINT received
  |
  v
NestJS shutdown hooks triggered (enableShutdownHooks())
  |
  v
Step 1: Stop accepting new HTTP connections
  |
  v
Step 2: Wait for in-flight requests (timeout: 10 seconds)
  |
  v
Step 3: Prisma.$disconnect() — close all DB connections
  |
  v
Step 4: Log shutdown complete
  |
  v
Process exit(0)
```

### Implementation
- `app.enableShutdownHooks()` in `main.ts`
- PrismaService implements `OnModuleDestroy` → calls `$disconnect()`
- Shutdown timeout: 10 seconds (configurable via env var)

---

## 7. Database Connection Retry Pattern

### Pattern: Startup Retry with Backoff
On application startup, if the database is not yet available (e.g., Docker container still starting), retry connection.

### Behavior
```
Application starts
  |
  v
PrismaService.onModuleInit()
  → Attempt prisma.$connect()
  → If fails:
    → Retry up to 5 times
    → Backoff: 1s, 2s, 4s, 8s, 16s (exponential)
    → Log each retry attempt
  → If all retries fail:
    → Log fatal error
    → Exit process with code 1 (fail fast)
```
