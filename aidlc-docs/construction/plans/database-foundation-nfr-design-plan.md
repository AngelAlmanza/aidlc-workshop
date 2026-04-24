# NFR Design Plan — Unit 0: Database Foundation

## Plan Overview
Incorporate NFR requirements into concrete design patterns and logical components for the database layer, error handling, logging, and project scaffolding.

---

## Clarifying Questions

### Q1: Correlation ID Propagation
How should the correlation ID (request ID) be generated and propagated across the request lifecycle?

A) Generate a UUID per request in a NestJS middleware, attach to `request` object, and pass through LoggingInterceptor
B) Use the `X-Request-ID` header if provided by the client/load balancer, otherwise generate one
C) Both — accept incoming `X-Request-ID` if present, generate if missing

[Answer]: A

### Q2: Prisma Error Mapping Granularity
The GlobalExceptionFilter maps Prisma errors to HTTP status codes. How granular should the mapping be?

A) Map only the most common codes (P2002 unique→409, P2025 not found→404, P2003 FK violation→400) — catch-all for others as 500
B) Comprehensive mapping of all Prisma error codes to appropriate HTTP statuses
C) Same as A, but log unmapped Prisma codes as warnings for future mapping

[Answer]: A

### Q3: Health Check Depth
The health check endpoint verifies database connectivity. Should it also check other readiness signals?

A) Database connectivity only (`SELECT 1`) — sufficient for Unit 0
B) Database connectivity + disk space check + memory usage
C) Database connectivity only for now, with an extensible pattern so later units can register additional checks

[Answer]: C

### Q4: Request Body Size Limit
The ValidationPipe enforces input validation. What should the global request body size limit be?

A) 1 MB — sufficient for JSON payloads (file uploads use presigned S3 URLs, not request body)
B) 5 MB — allows for larger payloads if needed
C) 10 MB — generous limit

[Answer]: C

---

## Execution Plan

### Phase 1: Security Patterns Design
- [x] Design GlobalExceptionFilter with Prisma error mapping and environment-aware detail levels
- [x] Design LoggingInterceptor with JSON lines output, correlation IDs, and PII exclusion
- [x] Design ValidationPipe configuration with class-validator integration
- [x] Design HttpSecurityMiddleware with Helmet configuration
- [x] Design rate limiting middleware scaffolding

### Phase 2: Resilience Patterns Design
- [x] Design graceful shutdown sequence (Prisma disconnect, in-flight request drain)
- [x] Design health check endpoint with extensible pattern
- [x] Design database connection retry logic on startup

### Phase 3: Logical Components Design
- [x] Design CommonModule component structure and exports
- [x] Design common interfaces (ApiResponse, PaginatedResponse, ApiErrorResponse)
- [x] Design environment configuration loading pattern
- [x] Design Docker Compose service configuration
