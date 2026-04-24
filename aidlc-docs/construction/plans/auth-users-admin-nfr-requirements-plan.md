# NFR Requirements Plan — Unit 1: Auth, Users, Admin

## Plan Overview
Assess non-functional requirements specific to authentication, user management, RBAC, and category management. Unit 0 established baseline NFR patterns (logging, error handling, health check, security headers, rate limiting scaffolding). Unit 1 activates and extends these for the security-critical auth layer.

## Unit Context
- **Stories**: US-01 to US-07, US-27, US-28
- **Modules**: AuthModule, UsersModule, CategoriesModule, CommonModule (RBAC guards)
- **Dependencies**: Unit 0 (Prisma schema, CommonModule scaffolding, NFR patterns)
- **Security Extension**: Enabled — all SECURITY rules enforced

---

## Clarifying Questions

### Q1: Session Token Delivery Mechanism
Unit 0 designed session tokens stored in the database. How should the token be delivered to the client?

A) HTTP-only secure cookie (Set-Cookie header with Secure, HttpOnly, SameSite=Strict) — browser manages automatically
B) Response body only (client stores in memory/localStorage and sends via Authorization: Bearer header)
C) Both — set cookie for browser clients AND return token in response body for API clients

[Answer]: B

### Q2: Password Hashing Cost Factor
Unit 0 specified bcrypt with cost factor >= 10. For Unit 1 implementation, what cost factor should be used?

A) 10 — standard, ~100ms per hash on modern hardware
B) 12 — stronger, ~300ms per hash (recommended for auth-critical systems)
C) No preference — use 10 as the default, tune later based on performance testing

[Answer]: A

### Q3: Session Cleanup Strategy
Expired sessions accumulate in the database over time. How should they be cleaned up?

A) Scheduled cron job (e.g., every hour, delete sessions where expiresAt < now())
B) Lazy cleanup — delete expired sessions only when encountered during validation
C) Both — lazy cleanup on validation + scheduled cron for bulk purge

[Answer]: A

### Q4: Audit Logging for Security Events
US-07 AC#4 requires logging role changes. Should Unit 1 implement a dedicated audit log table for security events, or use structured application logs only?

A) Structured application logs only (pino JSON lines) — query via CloudWatch/log aggregator
B) Dedicated AuditLog database table for security events (login, logout, role change, deactivation, lockout)
C) Both — structured logs for operational monitoring + AuditLog table for compliance queries

[Answer]: A

### Q5: MFA for Admin Accounts
SECURITY-12 requires MFA support for administrative accounts. Should Unit 1 implement MFA?

A) Yes — implement TOTP-based MFA (Google Authenticator / Authy) for admin accounts
B) Defer MFA to a future unit — document as a known gap with mitigation (permanent lockout + session invalidation)
C) Implement MFA scaffolding (database fields, enrollment endpoint) but defer enforcement to a later unit

[Answer]: B

### Q6: Rate Limiting Granularity
Unit 0 scaffolded rate limiting (100/min general, 10/min auth). Should rate limiting be per-IP, per-user, or per-endpoint?

A) Per-IP only — simplest, sufficient for small user base (< 100 employees)
B) Per-IP for unauthenticated endpoints (login), per-user for authenticated endpoints
C) Per-IP only for now, with the architecture supporting per-user in the future

[Answer]: A

---

## Execution Plan

### Phase 1: Security NFR Assessment
- [x] Map SECURITY rules to Unit 1 components (which rules are now fully applicable)
- [x] Define session security requirements (token delivery, cookie attributes, expiry)
- [x] Define password security requirements (hashing, validation, change flows)
- [x] Define brute-force protection NFRs (lockout thresholds, error messages)
- [x] Define RBAC NFRs (guard chain, deny-by-default, IDOR prevention)

### Phase 2: Performance NFR Assessment
- [x] Define auth endpoint response time targets
- [x] Define bcrypt hashing performance impact and mitigation
- [x] Define session validation overhead targets
- [x] Define user listing query performance targets (pagination, filtering)

### Phase 3: Reliability and Monitoring NFR Assessment
- [x] Define session cleanup strategy
- [x] Define audit logging requirements for security events
- [x] Define alerting requirements for auth failures and lockouts
- [x] Define error handling patterns specific to auth flows

### Phase 4: Tech Stack Additions
- [x] Identify new dependencies required for Unit 1 (if any)
- [x] Pin versions for all new dependencies
- [x] Define new environment variables for Unit 1
