# NFR Requirements — Unit 1: Auth, Users, Admin

## 1. Security Requirements

### SECURITY-01: Encryption at Rest and in Transit
**Status**: Compliant (inherited from Unit 0)
- Database connections use TLS in non-local environments (Unit 0 decision)
- No new data stores introduced in Unit 1
- Session tokens transmitted over HTTPS only (enforced by HSTS header from Unit 0)

### SECURITY-03: Application-Level Logging
**Status**: Compliant (extended in Unit 1)
- All auth events logged via pino JSON lines (inherited LoggingInterceptor)
- Security-specific log entries added:
  - Login success: `{ event: 'AUTH_LOGIN_SUCCESS', userId, email, correlationId }`
  - Login failure: `{ event: 'AUTH_LOGIN_FAILURE', email, reason, correlationId }` (no password logged)
  - Account lockout: `{ event: 'AUTH_ACCOUNT_LOCKED', email, consecutiveFailures, correlationId }`
  - Session invalidation: `{ event: 'AUTH_SESSION_INVALIDATED', userId, reason, correlationId }`
  - Role change: `{ event: 'USER_ROLE_CHANGED', userId, fromRole, toRole, changedBy, correlationId }`
  - User deactivation: `{ event: 'USER_DEACTIVATED', userId, deactivatedBy, correlationId }`
  - User activation: `{ event: 'USER_ACTIVATED', userId, activatedBy, correlationId }`
  - Password change: `{ event: 'AUTH_PASSWORD_CHANGED', userId, firstLogin: boolean, correlationId }`
- PII exclusion: email addresses logged only in auth events (necessary for lockout tracking by email), never in general request logs
- Passwords, tokens, and password hashes never logged

### SECURITY-04: HTTP Security Headers
**Status**: Compliant (inherited from Unit 0)
- Helmet middleware already configured in CommonModule
- No changes needed for Unit 1

### SECURITY-05: Input Validation
**Status**: Compliant (extended in Unit 1)
- All Unit 1 DTOs use class-validator decorators:
  - `LoginDto`: @IsEmail(), @IsNotEmpty()
  - `ChangePasswordDto`: @IsNotEmpty(), @MinLength(8), @IsBoolean() @IsOptional() for logoutOtherSessions
  - `CreateUserDto`: @IsNotEmpty(), @MaxLength(100), @IsEmail(), @IsEnum(Role)
  - `UserFilterDto`: @IsOptional() @IsBoolean(), @IsOptional() @IsEnum(Role), @IsOptional() @IsString(), @IsOptional() @IsInt() @Min(1), @IsOptional() @IsInt() @Min(1) @Max(100)
  - `ChangeRoleDto`: @IsEnum(Role)
  - `CreateCategoryDto`: @IsNotEmpty(), @MaxLength(100), @IsOptional() @MaxLength(500)
  - `UpdateCategoryDto`: @IsNotEmpty(), @MaxLength(100), @IsOptional() @MaxLength(500)
- Global ValidationPipe (whitelist + forbidNonWhitelisted) inherited from Unit 0
- Prisma parameterized queries prevent SQL injection (no raw string concatenation)

### SECURITY-08: Application-Level Access Control
**Status**: Compliant (fully implemented in Unit 1)
- Deny-by-default: Global AuthGuard registered as APP_GUARD — all endpoints require authentication unless decorated with @Public()
- Function-level authorization: RolesGuard registered as APP_GUARD — checks @Roles() decorator metadata server-side
- Object-level authorization:
  - Users can only access their own profile via GET /users/me (userId from session, not URL param)
  - Admin endpoints verify admin role server-side (not client-side hiding)
  - Self-protection: admins cannot deactivate or change their own role
- CORS: restricted to explicit origin via CORS_ORIGIN env var (inherited from Unit 0, no wildcard)
- Token validation: session token validated server-side on every request (AuthGuard checks DB + expiry + user active status)

### SECURITY-09: Security Hardening
**Status**: Compliant (extended in Unit 1)
- Generic error messages on login failure: "Invalid credentials or account locked" — never reveals whether email exists or account is locked
- No default credentials in application runtime code — default password used only in seed script and user registration (configurable via DEFAULT_USER_PASSWORD env var)
- Production error responses remain generic (inherited GlobalExceptionFilter from Unit 0)

### SECURITY-10: Software Supply Chain
**Status**: Compliant (extended in Unit 1)
- No new external dependencies required for Unit 1 (bcrypt already in Unit 0 tech stack)
- All existing dependencies remain pinned with exact versions
- package-lock.json maintained

### SECURITY-11: Secure Design Principles
**Status**: Compliant
- Authentication logic isolated in AuthModule
- Authorization logic isolated in CommonModule guards (AuthGuard, RolesGuard)
- User management isolated in UsersModule
- Rate limiting activated: 10 req/min per-IP on auth endpoints, 100 req/min per-IP on general endpoints
- Misuse case addressed: brute-force attack → permanent lockout after 5 failures, generic error messages prevent user enumeration

### SECURITY-12: Authentication and Credential Management
**Status**: Partially Compliant (MFA deferred)
- Password policy: minimum 8 characters enforced (breached password list check deferred per functional design Q6)
- Credential storage: bcrypt with cost factor 10 (adaptive algorithm)
- Session management: server-side expiration (8 hours), invalidated on logout, token delivered via Authorization: Bearer header
- Brute-force protection: permanent lockout after 5 consecutive failures, admin must unlock
- No hardcoded credentials in application code
- **Known Gap — MFA**: MFA for admin accounts deferred to a future unit. Mitigations in place:
  - Permanent account lockout after 5 failed attempts
  - Immediate session invalidation on deactivation/role change
  - Forced password change on first login
  - Rate limiting on auth endpoints (10 req/min)
  - Generic error messages prevent user enumeration

### SECURITY-13: Software and Data Integrity
**Status**: N/A for Unit 1
- No deserialization of untrusted data (DTOs validated via class-validator)
- No CDN resources in backend
- CI/CD pipeline not in Unit 1 scope

### SECURITY-14: Alerting and Monitoring
**Status**: Partially Applicable
- Security events logged as structured JSON (SECURITY-03 compliance) — queryable via CloudWatch Logs Insights
- Alerting configuration deferred to Infrastructure Design stage
- Recommended alert triggers for Unit 1 events:
  - Account lockout events (AUTH_ACCOUNT_LOCKED)
  - Bulk session invalidation events
  - Multiple failed login attempts from same IP
  - Role change events (USER_ROLE_CHANGED)
- Log retention: 90 days minimum (configured at infrastructure level)

### SECURITY-15: Exception Handling and Fail-Safe Defaults
**Status**: Compliant (extended in Unit 1)
- AuthGuard fails closed: invalid/expired/missing token → 401 Unauthorized (deny access)
- RolesGuard fails closed: insufficient role → 403 Forbidden (deny access)
- Password change with invalid current password → 400 (deny operation)
- Locked account login attempt → generic error (deny access, no information leakage)
- All auth service methods wrapped in try/catch with proper error propagation
- Prisma errors caught by GlobalExceptionFilter (inherited from Unit 0)

---

## 2. Performance Requirements

### Auth Endpoint Response Time Targets
| Endpoint | Target | Notes |
|---|---|---|
| POST /auth/login (success) | < 300ms | Includes bcrypt compare (~100ms) + DB queries |
| POST /auth/login (failure) | < 300ms | Same timing as success to prevent timing attacks |
| POST /auth/logout | < 100ms | Single DB delete |
| POST /auth/change-password | < 400ms | Includes bcrypt hash (~100ms) + bcrypt compare (~100ms) |
| GET /users (paginated) | < 200ms | Indexed queries with pagination |
| POST /users | < 300ms | Includes bcrypt hash (~100ms) for default password |
| PATCH /users/:id/deactivate | < 200ms | Update + bulk session delete |
| PATCH /users/:id/role | < 200ms | Update + bulk session delete |
| GET /users/me | < 50ms | User already loaded by AuthGuard |
| GET /categories | < 100ms | Simple indexed query |
| POST /categories | < 100ms | Simple insert with uniqueness check |

### Bcrypt Performance
- Cost factor 10: ~100ms per hash/compare operation
- Login flow: 1 bcrypt compare = ~100ms overhead
- Password change: 1 bcrypt compare + 1 bcrypt hash = ~200ms overhead
- User registration: 1 bcrypt hash = ~100ms overhead
- Acceptable for < 100 concurrent users

### Session Validation Overhead
- AuthGuard adds 1 DB query per request (session lookup by token)
- Target: < 10ms per session validation query (indexed on token)
- User load adds 1 DB query (by ID, primary key) — < 5ms
- Total auth overhead per request: < 15ms

### Pagination Performance
- User listing: default 10 per page, max 100
- ILIKE search on name/email: acceptable for < 1000 users total
- For larger datasets: consider full-text search index (deferred)

---

## 3. Reliability Requirements

### Session Cleanup
- Scheduled cron job runs every hour via @nestjs/schedule
- Deletes all Session records where `expiresAt < now()`
- Cron expression: `0 * * * *` (top of every hour)
- Logged: `{ event: 'SESSION_CLEANUP', deletedCount, correlationId }`
- Non-blocking: cleanup failure does not affect application availability

### Error Handling Patterns (Auth-Specific)
| Scenario | Behavior | HTTP Status |
|---|---|---|
| Invalid credentials | Generic error, log failure | 401 |
| Account locked | Same generic error as invalid credentials | 401 |
| Expired session | Delete session, return unauthorized | 401 |
| Insufficient role | Forbidden error | 403 |
| Password change required | Redirect hint in response | 403 |
| Email already exists | Conflict error | 409 |
| Category name exists | Conflict error | 409 |
| User not found | Not found error | 404 |
| Self-deactivation attempt | Bad request error | 400 |
| Self-role-change attempt | Bad request error | 400 |
| Same role assignment | Bad request error | 400 |
| Invalid current password | Bad request error | 400 |
| New password same as current | Bad request error | 400 |

### Timing Attack Prevention
- Login endpoint must take approximately the same time for valid and invalid emails
- When email not found: still perform a dummy bcrypt compare to equalize response time
- This prevents attackers from determining whether an email exists based on response timing

---

## 4. Maintainability Requirements

### Code Organization
- AuthModule: controller, service, guards (AuthGuard, RolesGuard), decorators (@Public, @Roles, @CurrentUser)
- UsersModule: controller, service
- CategoriesModule: controller, service
- Each module follows NestJS conventions: module, controller, service, DTOs, specs

### Testing Requirements
- Unit tests for: AuthService (login, logout, password change, lockout check), UsersService (CRUD, deactivation, role change), CategoriesService (CRUD, deactivation), AuthGuard, RolesGuard
- Integration tests for: login flow end-to-end, session invalidation on deactivation/role change, brute-force lockout, RBAC enforcement
- Property-based testing (partial — per extension config): pure functions only (e.g., lockout check logic, password validation)

---

## 5. Known Gaps and Mitigations

| Gap | SECURITY Rule | Mitigation | Priority |
|---|---|---|---|
| MFA not implemented | SECURITY-12 | Permanent lockout, rate limiting, forced password change, session invalidation | Future unit |
| Breached password check not implemented | SECURITY-12 | Minimum 8 character length enforced | Low risk for < 100 users |
| Alerting not configured | SECURITY-14 | Structured logs enable future alerting setup at infrastructure level | Infrastructure Design |
