# NFR Requirements Plan — Unit 0: Database Foundation

## Plan Overview
Assess non-functional requirements applicable to the database layer, project scaffolding, and cross-cutting infrastructure established in Unit 0.

---

## Clarifying Questions

### Q1: Database Connection Pooling
What connection pool size should Prisma use for local development?

A) Default Prisma pool size (based on `num_cpus * 2 + 1`, typically ~5 for dev)
B) Explicit small pool (e.g., 5 connections) — predictable for Docker-based local dev
C) No preference — use Prisma defaults and tune later

[Answer]: C

### Q2: Database Backup Strategy (Local Dev)
For the Docker Compose PostgreSQL setup, should we include a volume-based backup mechanism?

A) Named Docker volume only — sufficient for local dev, data persists across restarts
B) Named volume + a documented `pg_dump` command in package.json for manual backups
C) No persistence — ephemeral container, re-seed on each restart (simplest for dev)

[Answer]: A

### Q3: Log Output Format
What structured log format should the LoggingInterceptor use?

A) JSON lines (one JSON object per log entry) — machine-parseable, CloudWatch-compatible
B) Human-readable format for local dev, JSON for production (configurable via NODE_ENV)
C) JSON always — consistency across environments

[Answer]: A

### Q4: Session Expiry Duration
What should the default session TTL be?

A) 8 hours (standard workday)
B) 24 hours
C) 1 hour (more secure, shorter window)
D) Configurable via environment variable with a default of 24 hours

[Answer]: A

### Q5: Rate Limiting Scope
Rate limiting will be implemented in Unit 1 (AuthModule), but the CommonModule scaffolding can prepare the middleware. What rate limit defaults should be configured?

A) 100 requests per minute per IP for general endpoints, 10 per minute for auth endpoints
B) 60 requests per minute per IP globally, with per-route overrides in later units
C) No rate limiting defaults in Unit 0 — defer entirely to Unit 1

[Answer]: A

### Q6: Error Response Detail Level
The GlobalExceptionFilter will standardize error responses. How much detail should non-production environments expose?

A) Full stack traces and internal details in development, generic messages in production
B) Generic messages always — same behavior across all environments
C) Configurable: verbose in development, minimal in staging, generic in production

[Answer]: A

---

## Execution Plan

### Phase 1: Security NFR Assessment
- [x] Map SECURITY-01 through SECURITY-15 applicability to Unit 0 artifacts
- [x] Document encryption requirements for database and connections
- [x] Document logging requirements for CommonModule
- [x] Document input validation strategy for global pipes

### Phase 2: Performance NFR Assessment
- [x] Document database indexing strategy and query performance targets
- [x] Document connection pooling configuration
- [x] Document response time targets applicable to Unit 0

### Phase 3: Reliability NFR Assessment
- [x] Document error handling patterns for GlobalExceptionFilter
- [x] Document database health check strategy
- [x] Document graceful shutdown behavior

### Phase 4: Tech Stack Decisions
- [x] Confirm and document all dependency versions (Prisma, NestJS, PostgreSQL, etc.)
- [x] Document Docker image versions and pinning strategy
- [x] Document development tooling decisions
