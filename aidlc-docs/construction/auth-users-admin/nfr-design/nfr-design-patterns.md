# NFR Design Patterns — Unit 1: Auth, Users, Admin

## 1. AuthGuard Pattern

### Pattern: Session-Based Request Authentication with Password Change Enforcement
Validates the Bearer token, loads the user, checks active status, and enforces password change requirement — all in a single guard.

### Token Extraction
- Source: `Authorization` header only (Q1: A)
- Format: `Bearer <token>`
- If header missing or malformed → 401 Unauthorized `{ message: "Unauthorized" }`

### Behavior
```
Request arrives
  |
  v
AuthGuard.canActivate(context)
  |
  +-- Check @Public() metadata on handler
  |     Yes → return true (skip auth)
  |
  +-- Extract token from Authorization header
  |     Parse "Bearer <token>"
  |     If missing/malformed → throw UnauthorizedException
  |
  +-- Look up session in DB
  |     Query: Session WHERE token = extractedToken
  |     If not found → throw UnauthorizedException
  |
  +-- Check session expiry
  |     If session.expiresAt <= now()
  |       → Delete expired session
  |       → throw UnauthorizedException
  |
  +-- Load user from session
  |     Query: User WHERE id = session.userId AND deletedAt IS NULL
  |     If not found → delete session → throw UnauthorizedException
  |
  +-- Check user active status
  |     If user.active = false
  |       → Delete session → throw UnauthorizedException
  |
  +-- Check password change requirement (Q2: C — inside AuthGuard)
  |     If user.requiresPasswordChange = true
  |       AND request path is NOT POST /auth/change-password
  |       AND request path is NOT POST /auth/logout
  |       → throw ForbiddenException({ message: "Password change required",
  |           passwordChangeRequired: true })
  |
  +-- Attach to request context
  |     request.user = user (excluding passwordHash)
  |     request.sessionId = session.id
  |
  +-- return true
```

### Error Responses
| Scenario | Status | Body |
|---|---|---|
| Missing/malformed token | 401 | `{ message: "Unauthorized" }` |
| Token not found in DB | 401 | `{ message: "Unauthorized" }` |
| Session expired | 401 | `{ message: "Unauthorized" }` |
| User not found/deleted | 401 | `{ message: "Unauthorized" }` |
| User deactivated | 401 | `{ message: "Unauthorized" }` |
| Password change required | 403 | `{ message: "Password change required", passwordChangeRequired: true }` |

### Implementation Notes
- AuthGuard implements `CanActivate` interface
- Uses `Reflector` to read `@Public()` metadata
- Injects `PrismaService` for session/user queries
- All 401 responses are identical to prevent information leakage

---

## 2. RolesGuard Pattern

### Pattern: Metadata-Based Role Authorization
Checks the authenticated user's role against the roles required by the endpoint.

### Behavior
```
Request arrives (after AuthGuard has passed)
  |
  v
RolesGuard.canActivate(context)
  |
  +-- Read @Roles() metadata from handler
  |     If no @Roles() metadata → return true (any authenticated user allowed)
  |
  +-- Get user from request context (attached by AuthGuard)
  |     If no user → throw ForbiddenException (should not happen if AuthGuard ran)
  |
  +-- Check user.role against required roles
  |     If user.role is in requiredRoles → return true
  |     Otherwise → throw ForbiddenException
  |
  v
Return true or throw ForbiddenException
```

### Error Response
| Scenario | Status | Body |
|---|---|---|
| Role not in allowed list | 403 | `{ message: "Forbidden resource" }` |

---

## 3. Guard Registration Pattern (Per-Controller)

### Pattern: Explicit Per-Controller Guard Decoration (Q4: B)
Guards are applied explicitly on each controller using `@UseGuards()` rather than global APP_GUARD.

### Usage Pattern
```
// Protected controller — requires auth + specific roles
@Controller('users')
@UseGuards(AuthGuard, RolesGuard)
@Roles(Role.ADMIN)
export class UsersController {

  @Get('me')
  @Roles()  // Override: any authenticated user (empty roles = auth only)
  getProfile(@CurrentUser() user) { ... }

  @Post()
  // Inherits @Roles(Role.ADMIN) from controller level
  registerUser(@Body() dto) { ... }
}

// Public controller — no guards
@Controller('auth')
export class AuthController {

  @Post('login')
  // No guards — public endpoint
  login(@Body() dto) { ... }

  @Post('logout')
  @UseGuards(AuthGuard)
  // Auth only, no role check needed
  logout(@CurrentUser() user) { ... }

  @Post('change-password')
  @UseGuards(AuthGuard)
  // Auth only — AuthGuard allows this even when passwordChangeRequired=true
  changePassword(@CurrentUser() user, @Body() dto) { ... }
}

// Mixed controller — auth required, role varies per method
@Controller('categories')
@UseGuards(AuthGuard, RolesGuard)
export class CategoriesController {

  @Get()
  @Roles()  // Any authenticated user
  listCategories() { ... }

  @Post()
  @Roles(Role.ADMIN)
  createCategory(@Body() dto) { ... }

  @Put(':id')
  @Roles(Role.ADMIN)
  updateCategory(@Param('id') id, @Body() dto) { ... }

  @Patch(':id/deactivate')
  @Roles(Role.ADMIN)
  deactivateCategory(@Param('id') id) { ... }
}
```

### Guard Execution Order
When `@UseGuards(AuthGuard, RolesGuard)` is applied:
1. AuthGuard executes first (validates session, loads user)
2. RolesGuard executes second (checks role against @Roles metadata)
3. If either guard throws, the request is rejected

### @Roles() Behavior
- `@Roles(Role.ADMIN)` — only ADMIN allowed
- `@Roles(Role.ADMIN, Role.PANEL_MEMBER)` — ADMIN or PANEL_MEMBER allowed
- `@Roles()` or no `@Roles()` — any authenticated user allowed (RolesGuard passes if no metadata)

---

## 4. Custom Decorator Patterns

### @Public() Decorator
```
Purpose: Mark an endpoint as public (skip AuthGuard)
Metadata key: 'isPublic'
Usage: @Public() on handler method
AuthGuard reads: reflector.get('isPublic', handler) → if true, skip auth
```

### @Roles(...roles) Decorator
```
Purpose: Define required roles for an endpoint
Metadata key: 'roles'
Usage: @Roles(Role.ADMIN) on handler or controller
RolesGuard reads: reflector.getAllAndOverride('roles', [handler, class])
```

### @CurrentUser() Decorator
```
Purpose: Extract the authenticated user from request context
Type: Parameter decorator
Usage: @CurrentUser() user: User in handler parameters
Implementation: createParamDecorator((data, ctx) => ctx.switchToHttp().getRequest().user)
```

### @CurrentSessionId() Decorator
```
Purpose: Extract the current session ID from request context
Type: Parameter decorator
Usage: @CurrentSessionId() sessionId: string in handler parameters
Implementation: createParamDecorator((data, ctx) => ctx.switchToHttp().getRequest().sessionId)
```

---

## 5. Session Management Patterns

### 5.1 Session Creation Pattern
```
Function: createSession(userId: string): SessionResponse

Step 1: Generate token
  → crypto.randomBytes(32).toString('hex')
  → 64-character hex string (256-bit entropy)

Step 2: Calculate expiry
  → new Date(Date.now() + SESSION_EXPIRY_HOURS * 60 * 60 * 1000)

Step 3: Persist session
  → prisma.session.create({ data: { userId, token, expiresAt } })

Step 4: Return SessionResponse
  → { token, expiresAt: session.expiresAt.toISOString() }
```

### 5.2 Session Cleanup Cron Pattern
```
@Cron('0 * * * *')  // Every hour at minute 0
async cleanupExpiredSessions(): Promise<void>

Step 1: Delete expired sessions
  → prisma.session.deleteMany({ where: { expiresAt: { lt: new Date() } } })

Step 2: Log result
  → logger.log({ event: 'SESSION_CLEANUP', deletedCount: result.count })
```

**Registration**: The cron method lives in `AuthService`. `ScheduleModule.forRoot()` is already imported in AppModule from Unit 0.

### 5.3 Bulk Session Invalidation Pattern
```
Function: invalidateAllUserSessions(userId: string): void

Step 1: Delete all sessions for user
  → prisma.session.deleteMany({ where: { userId } })

Step 2: Log event
  → logger.log({ event: 'AUTH_SESSION_INVALIDATED', userId, reason: 'bulk' })
```

Used by: user deactivation, user activation (reset), role change.

### 5.4 Selective Session Invalidation Pattern
```
Function: invalidateAllUserSessionsExcept(userId: string, currentSessionId: string): void

Step 1: Delete all sessions except current
  → prisma.session.deleteMany({ where: { userId, id: { not: currentSessionId } } })

Step 2: Log event
  → logger.log({ event: 'AUTH_SESSION_INVALIDATED', userId, reason: 'password_change', kept: currentSessionId })
```

Used by: password change with `logoutOtherSessions=true`.

---

## 6. Security Event Logging Pattern

### Pattern: Structured JSON Security Events
All security events are logged via pino (nestjs-pino) as structured JSON. No database table (Q4 from NFR requirements: A).

### Event Format
```json
{
  "level": "info",
  "timestamp": "2026-04-24T12:00:00.000Z",
  "correlationId": "clxyz123abc",
  "event": "AUTH_LOGIN_SUCCESS",
  "userId": "cluser456def",
  "email": "user@example.com",
  "metadata": {}
}
```

### Security Event Catalog
| Event | Level | Fields | Trigger |
|---|---|---|---|
| AUTH_LOGIN_SUCCESS | info | userId, email | Successful login |
| AUTH_LOGIN_FAILURE | warn | email, reason | Failed login (invalid credentials, inactive, locked) |
| AUTH_ACCOUNT_LOCKED | warn | email, consecutiveFailures | 5th consecutive failure |
| AUTH_LOGOUT | info | userId, sessionId | User logout |
| AUTH_PASSWORD_CHANGED | info | userId, firstLogin | Password change (first or regular) |
| AUTH_SESSION_INVALIDATED | info | userId, reason, count | Bulk or selective session invalidation |
| AUTH_SESSION_CLEANUP | info | deletedCount | Hourly cron cleanup |
| USER_CREATED | info | userId, email, role, createdBy | Admin registers new user |
| USER_DEACTIVATED | warn | userId, deactivatedBy | Admin deactivates user |
| USER_ACTIVATED | info | userId, activatedBy | Admin activates/unlocks user |
| USER_ROLE_CHANGED | warn | userId, fromRole, toRole, changedBy | Admin changes user role |
| CATEGORY_CREATED | info | categoryId, name, createdBy | Admin creates category |
| CATEGORY_DEACTIVATED | info | categoryId, deactivatedBy | Admin deactivates category |

### Log Level Strategy
- `info`: Normal operations (login success, logout, creation)
- `warn`: Security-relevant events (login failure, lockout, deactivation, role change)
- `error`: System errors (DB failures, unexpected exceptions)

---

## 7. Timing Attack Prevention Pattern

### Pattern: Constant-Time Login Response
Ensures login endpoint takes approximately the same time regardless of whether the email exists.

### Behavior
```
Login request received
  |
  +-- Email found in DB?
  |     Yes → bcrypt.compare(password, user.passwordHash)  [~100ms]
  |     No  → bcrypt.compare(password, DUMMY_HASH)         [~100ms]
  |
  v
Both paths take ~100ms due to bcrypt
  → Attacker cannot distinguish "email not found" from "wrong password" by timing
```

### DUMMY_HASH
- Pre-computed bcrypt hash stored as a constant in AuthService
- Generated once at module initialization: `bcrypt.hashSync('dummy-password-for-timing', 10)`
- Never used for actual authentication — only to equalize response time

---

## 8. Brute-Force Lockout Check Pattern

### Pattern: Consecutive Failure Counting via LoginAttempt Table

### Query Logic
```
Function: isAccountLocked(email: string): boolean

Step 1: Find last successful login
  → SELECT * FROM LoginAttempt
    WHERE email = :email AND success = true
    ORDER BY createdAt DESC LIMIT 1

Step 2: Count consecutive failures
  → If lastSuccess exists:
    → COUNT(*) FROM LoginAttempt
      WHERE email = :email AND success = false AND createdAt > lastSuccess.createdAt
  → If no lastSuccess:
    → COUNT(*) FROM LoginAttempt
      WHERE email = :email AND success = false

Step 3: Return count >= MAX_LOGIN_ATTEMPTS (default: 5)
```

### Prisma Implementation Approach
Two queries executed sequentially (not a raw SQL query):
1. `prisma.loginAttempt.findFirst({ where: { email, success: true }, orderBy: { createdAt: 'desc' } })`
2. `prisma.loginAttempt.count({ where: { email, success: false, createdAt: lastSuccess ? { gt: lastSuccess.createdAt } : undefined } })`

### Performance
- Composite index on `(email, success, createdAt)` ensures both queries are fast (< 5ms)
- For < 100 users with moderate login frequency, this is well within performance targets

---

## 9. Rate Limiting Activation Pattern

### Pattern: Per-Controller Throttle Decoration
Unit 0 configured ThrottlerModule globally with two named profiles. Unit 1 activates them per-controller.

### Auth Controller (Strict Rate Limiting)
```
@Controller('auth')
@UseGuards(ThrottlerGuard)
@Throttle({ auth: { ttl: 60000, limit: 10 } })
export class AuthController {
  // All auth endpoints: 10 req/min per IP
}
```

### Other Controllers (General Rate Limiting)
```
@Controller('users')
@UseGuards(ThrottlerGuard, AuthGuard, RolesGuard)
// Default general throttle applies: 100 req/min per IP
export class UsersController { ... }

@Controller('categories')
@UseGuards(ThrottlerGuard, AuthGuard, RolesGuard)
// Default general throttle applies: 100 req/min per IP
export class CategoriesController { ... }
```

### Health Check (No Rate Limiting)
```
@Controller('health')
@SkipThrottle()
export class HealthController { ... }
```

### Guard Order on Protected Controllers
`@UseGuards(ThrottlerGuard, AuthGuard, RolesGuard)` — rate limit checked first, then auth, then role.

---

## 10. Category Uniqueness Pattern

### Pattern: Application-Level Case-Insensitive Check (Q3: C)

### Create Flow
```
Step 1: Check uniqueness (case-insensitive)
  → prisma.category.findFirst({
      where: {
        name: { equals: input.name, mode: 'insensitive' },
        deletedAt: null
      }
    })
  → If found → throw ConflictException("Category name already exists")

Step 2: Create category
  → prisma.category.create({ data: { name: input.name, ... } })
  → DB unique constraint on name catches exact-case race conditions
```

### Update Flow
```
Step 1: Check uniqueness excluding self (case-insensitive)
  → prisma.category.findFirst({
      where: {
        name: { equals: input.name, mode: 'insensitive' },
        id: { not: categoryId },
        deletedAt: null
      }
    })
  → If found → throw ConflictException("Category name already exists")

Step 2: Update category
  → prisma.category.update({ where: { id: categoryId }, data: { ... } })
```

**Note**: Prisma's `mode: 'insensitive'` translates to PostgreSQL `ILIKE` comparison, which is sufficient for case-insensitive matching without the CITEXT extension.
