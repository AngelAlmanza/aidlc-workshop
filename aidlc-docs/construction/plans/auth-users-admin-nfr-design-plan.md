# NFR Design Plan — Unit 1: Auth, Users, Admin

## Plan Overview
Design NFR patterns and logical components for authentication, user management, RBAC, and category management. Unit 0 established baseline patterns (GlobalExceptionFilter, LoggingInterceptor, ValidationPipe, Helmet, ThrottlerModule scaffolding, PrismaModule, HealthModule). Unit 1 activates rate limiting per-route, adds auth/RBAC guards, session management, and security event logging.

## Unit Context
- **NFR Requirements**: Session via Bearer token, bcrypt cost 10, hourly session cleanup cron, structured logs only, MFA deferred, per-IP rate limiting
- **Modules**: AuthModule, UsersModule, CategoriesModule, CommonModule (guards + decorators)
- **Dependencies**: Unit 0 patterns (all inherited and extended)

---

## Clarifying Questions

### Q1: Token Extraction Strategy
The AuthGuard needs to extract the Bearer token from requests. Should it support multiple extraction sources for flexibility?

A) Authorization header only (`Bearer <token>`) — simplest, standard REST API approach
B) Authorization header with fallback to a custom header (e.g., `X-Session-Token`) for non-standard clients
C) Authorization header only, but with clear error messages distinguishing "missing token" from "invalid token"

[Answer]: A

### Q2: Password Change Guard Enforcement
When `requiresPasswordChange=true`, the AuthGuard must block access to all endpoints except password change and logout. How should this be implemented?

A) Inside AuthGuard itself — check the flag after session validation and return 403 with a `passwordChangeRequired` field
B) Separate dedicated middleware/guard (PasswordChangeGuard) that runs after AuthGuard
C) Inside AuthGuard — simplest, keeps all auth logic in one place with a clear error response

[Answer]: C

### Q3: Category Uniqueness Check — Case Sensitivity
Business rules specify case-insensitive category name uniqueness. How should this be enforced at the database level?

A) Application-level only — use `LOWER()` in Prisma queries, keep DB constraint case-sensitive
B) Add a PostgreSQL `CITEXT` extension for the category name column (true case-insensitive at DB level)
C) Application-level `LOWER()` check is sufficient — the unique DB constraint catches exact duplicates as a safety net

[Answer]: C

### Q4: Guard Registration Strategy
AuthGuard and RolesGuard need to be global. Should they be registered via APP_GUARD in AppModule or applied per-controller?

A) Global APP_GUARD registration — all endpoints protected by default, use @Public() to opt out
B) Per-controller decoration — more explicit but requires remembering to add guards to every controller
C) Global APP_GUARD — consistent with deny-by-default principle (SECURITY-08), less error-prone

[Answer]: B

---

## Execution Plan

### Phase 1: Authentication Patterns
- [x] Design AuthGuard pattern (token extraction, session validation, user loading, password change enforcement)
- [x] Design RolesGuard pattern (metadata reflection, role checking, error responses)
- [x] Design decorator patterns (@Public, @Roles, @CurrentUser)
- [x] Design guard execution order and registration

### Phase 2: Session Management Patterns
- [x] Design session creation pattern (token generation, expiry calculation)
- [x] Design session cleanup cron pattern (scheduled deletion of expired sessions)
- [x] Design bulk session invalidation pattern (deactivation, role change)

### Phase 3: Security Event Logging Patterns
- [x] Design structured security event log format
- [x] Design timing attack prevention pattern (dummy bcrypt on invalid email)
- [x] Design brute-force lockout check pattern (consecutive failure counting)

### Phase 4: Rate Limiting Activation
- [x] Design per-route throttle decorator usage for auth endpoints
- [x] Design throttle skip for health check and public endpoints

### Phase 5: Logical Component Assembly
- [x] Define AuthModule component structure and exports
- [x] Define UsersModule component structure
- [x] Define CategoriesModule component structure
- [x] Define CommonModule extensions (guards, decorators)
- [x] Define module dependency graph for Unit 1
