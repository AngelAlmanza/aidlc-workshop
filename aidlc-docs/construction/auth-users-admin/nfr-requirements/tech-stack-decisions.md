# Tech Stack Decisions — Unit 1: Auth, Users, Admin

## Dependencies (No New External Dependencies)

Unit 1 uses only dependencies already established in Unit 0. No new npm packages are required.

| Technology | Version | Usage in Unit 1 | Source |
|---|---|---|---|
| bcrypt | ^5.x | Password hashing (cost factor 10), credential comparison | Unit 0 |
| @nestjs/throttler | ^6.x | Rate limiting activation (10/min auth, 100/min general) | Unit 0 |
| @nestjs/schedule | ^4.x | Session cleanup cron job (hourly) | Unit 0 |
| class-validator | ^0.14 | DTO validation decorators for all Unit 1 DTOs | Unit 0 |
| class-transformer | ^0.5 | DTO transformation, whitelist enforcement | Unit 0 |
| nestjs-pino | ^4.x | Structured logging for security events | Unit 0 |
| crypto (Node.js built-in) | N/A | Session token generation (randomBytes) | Built-in |

---

## Session Token Configuration

| Setting | Value | Rationale |
|---|---|---|
| Token generation | `crypto.randomBytes(32).toString('hex')` | 256-bit cryptographically random, URL-safe |
| Token delivery | Authorization: Bearer header (response body) | Client manages token storage (Q1: B) |
| Token storage (client) | In-memory or sessionStorage (recommended) | Avoid localStorage for XSS mitigation |
| Token expiry | 8 hours (SESSION_EXPIRY_HOURS) | Standard workday session |
| Token validation | Server-side DB lookup on every request | AuthGuard checks token + expiry + user status |

---

## Password Configuration

| Setting | Value | Rationale |
|---|---|---|
| Hashing algorithm | bcrypt | Adaptive, industry standard |
| Cost factor | 10 | ~100ms per operation, acceptable for < 100 users (Q2: A) |
| Minimum length | 8 characters | Per functional design Q6 |
| Default password | ChangeMe123! | Fixed for all new users, same as admin seed (Q3: A from functional design) |
| Breached list check | Deferred | Minimum length sufficient for small internal tool |

---

## Rate Limiting Configuration

| Setting | Value | Rationale |
|---|---|---|
| Strategy | Per-IP (Q6: A) | Sufficient for < 100 employees, simplest implementation |
| Auth endpoints | 10 requests/minute | POST /auth/login, POST /auth/change-password |
| General endpoints | 100 requests/minute | All other authenticated endpoints |
| Implementation | @nestjs/throttler with @Throttle() decorator | Per-route override for auth endpoints |
| Storage | In-memory (default) | Acceptable for single-instance deployment |

---

## Session Cleanup Configuration

| Setting | Value | Rationale |
|---|---|---|
| Strategy | Scheduled cron job (Q3: A) | Predictable, bulk cleanup |
| Schedule | Every hour (`0 * * * *`) | Balances DB hygiene with query overhead |
| Implementation | @nestjs/schedule @Cron() in AuthService | Reuses existing schedule dependency |
| Logging | JSON log entry with deletedCount | Operational visibility |

---

## Audit Logging Configuration

| Setting | Value | Rationale |
|---|---|---|
| Strategy | Structured application logs only (Q4: A) | Pino JSON lines, queryable via CloudWatch |
| No database table | Deferred | Structured logs sufficient for < 100 users |
| Log format | JSON lines with event type, userId, correlationId | Machine-parseable, filterable |
| Retention | 90 days (configured at infrastructure level) | Per SECURITY-14 |

---

## Environment Variables (Unit 1 Additions)

| Variable | Type | Default | Description |
|---|---|---|---|
| BCRYPT_SALT_ROUNDS | number | 10 | bcrypt cost factor for password hashing |
| MAX_LOGIN_ATTEMPTS | number | 5 | Consecutive failures before permanent lockout |
| DEFAULT_USER_PASSWORD | string | ChangeMe123! | Default password assigned to new users |
| SESSION_CLEANUP_CRON | string | 0 * * * * | Cron expression for session cleanup job |

These extend the Unit 0 environment variable schema. All existing Unit 0 variables remain unchanged.

---

## MFA Decision

| Decision | Value | Rationale |
|---|---|---|
| MFA implementation | Deferred (Q5: B) | Documented as known gap per SECURITY-12 |
| Mitigations | Permanent lockout (5 failures), rate limiting (10/min auth), forced password change, immediate session invalidation on deactivation/role change | Multiple layers of defense compensate for MFA absence |
| Future path | TOTP-based MFA for admin accounts in a dedicated security-hardening unit | Can be added without breaking changes |

---

## Module Structure (Unit 1)

```
backend/src/
  auth/
    auth.module.ts
    auth.controller.ts
    auth.service.ts
    dto/
      login.dto.ts
      change-password.dto.ts
    guards/
      auth.guard.ts
      roles.guard.ts
    decorators/
      public.decorator.ts
      roles.decorator.ts
      current-user.decorator.ts
  users/
    users.module.ts
    users.controller.ts
    users.service.ts
    dto/
      create-user.dto.ts
      user-filter.dto.ts
      change-role.dto.ts
  categories/
    categories.module.ts
    categories.controller.ts
    categories.service.ts
    dto/
      create-category.dto.ts
      update-category.dto.ts
```

**Note**: Guards and decorators live in `auth/` module since they are authentication/authorization concerns. They are exported and registered globally via APP_GUARD in AppModule.
