# Logical Components — Unit 1: Auth, Users, Admin

## Component Architecture

```
+------------------------------------------------------------------+
|                        AppModule                                  |
|  (imports Unit 0 modules + Unit 1 modules)                       |
|                                                                   |
|  +--- Unit 0 (inherited) ----------------------------------------|
|  | CommonModule | PrismaModule | HealthModule | ThrottlerModule  ||
|  +----------------------------------------------------------------|
|                                                                   |
|  +--- Unit 1 (new) ----------------------------------------------|
|  |                                                                |
|  |  +--------------------+  +--------------------+               |
|  |  |    AuthModule      |  |   UsersModule      |               |
|  |  |                    |  |                    |               |
|  |  | - AuthController   |  | - UsersController  |               |
|  |  | - AuthService      |  | - UsersService     |               |
|  |  | - AuthGuard        |  | - DTOs             |               |
|  |  | - RolesGuard       |  +--------------------+               |
|  |  | - Decorators       |                                       |
|  |  | - DTOs             |  +--------------------+               |
|  |  +--------------------+  | CategoriesModule   |               |
|  |                          |                    |               |
|  |                          | - CategoriesCtrl   |               |
|  |                          | - CategoriesService|               |
|  |                          | - DTOs             |               |
|  |                          +--------------------+               |
|  +----------------------------------------------------------------|
+------------------------------------------------------------------+
```

### Text Alternative
```
AppModule
  +-- Unit 0 (inherited):
  |     +-- CommonModule (filters, interceptors, pipes, middleware)
  |     +-- PrismaModule (global DB connection)
  |     +-- HealthModule (health check endpoint)
  |     +-- ThrottlerModule (rate limiting config)
  +-- Unit 1 (new):
        +-- AuthModule (auth controller, service, guards, decorators)
        +-- UsersModule (users controller, service)
        +-- CategoriesModule (categories controller, service)
```

---

## Unit 1 Module Details

### 1. AuthModule

**Purpose**: Authentication, session management, guards, and decorators.

**Imports**: PrismaModule (global — no explicit import needed), ConfigModule (global)

**Exports**: AuthGuard, RolesGuard, decorators (for use by other controllers via per-controller @UseGuards)

| Component | Type | Responsibility |
|---|---|---|
| AuthController | Controller | POST /auth/login, POST /auth/logout, POST /auth/change-password |
| AuthService | Service | Credential validation, session CRUD, lockout check, login tracking, password change, session cleanup cron |
| AuthGuard | Guard | Token extraction, session validation, user loading, password change enforcement |
| RolesGuard | Guard | Role-based access control via @Roles() metadata |
| @Public() | Decorator | Mark endpoint as public (skip AuthGuard) |
| @Roles(...roles) | Decorator | Define required roles for endpoint |
| @CurrentUser() | Decorator | Extract authenticated user from request |
| @CurrentSessionId() | Decorator | Extract session ID from request |
| LoginDto | DTO | email (IsEmail), password (IsNotEmpty) |
| ChangePasswordDto | DTO | currentPassword (IsNotEmpty, optional for first login), newPassword (MinLength 8), logoutOtherSessions (IsBoolean, optional) |

**AuthController Route Details**:

| Route | Method | Guards | Rate Limit | Description |
|---|---|---|---|---|
| /auth/login | POST | ThrottlerGuard | 10/min per IP | Login with credentials |
| /auth/logout | POST | ThrottlerGuard, AuthGuard | 10/min per IP | Invalidate current session |
| /auth/change-password | POST | ThrottlerGuard, AuthGuard | 10/min per IP | Change password (first login or regular) |

**AuthService Methods**:

| Method | Description |
|---|---|
| validateCredentials(email, password) | Check lockout, find user, verify password, track attempt |
| createSession(userId) | Generate token, persist session, return SessionResponse |
| invalidateSession(sessionId) | Delete single session |
| invalidateAllUserSessions(userId) | Delete all sessions for user |
| invalidateAllUserSessionsExcept(userId, sessionId) | Delete all sessions except current |
| isAccountLocked(email) | Count consecutive failures, return boolean |
| trackLoginAttempt(email, success, ipAddress?) | Create LoginAttempt record |
| changePassword(userId, dto, sessionId) | Validate current password (if not first login), hash new, update, optionally invalidate other sessions |
| cleanupExpiredSessions() | Cron: delete expired sessions hourly |

**Constants**:
- `DUMMY_HASH`: Pre-computed bcrypt hash for timing attack prevention
- `MAX_LOGIN_ATTEMPTS`: From env var (default: 5)
- `SESSION_EXPIRY_HOURS`: From env var (default: 8)
- `BCRYPT_SALT_ROUNDS`: From env var (default: 10)
- `DEFAULT_USER_PASSWORD`: From env var (default: "ChangeMe123!")

---

### 2. UsersModule

**Purpose**: User registration, management, and profile.

**Imports**: AuthModule (for AuthGuard, RolesGuard, decorators)

| Component | Type | Responsibility |
|---|---|---|
| UsersController | Controller | User CRUD endpoints (admin) + profile (self) |
| UsersService | Service | User creation, deactivation, activation, role change, listing, profile |
| CreateUserDto | DTO | name (IsNotEmpty, MaxLength 100), email (IsEmail), role (IsEnum Role) |
| UserFilterDto | DTO | active? (IsBoolean), role? (IsEnum), search? (IsString), page (IsInt, Min 1), limit (IsInt, Min 1, Max 100) |
| ChangeRoleDto | DTO | role (IsEnum Role) |

**UsersController Route Details**:

| Route | Method | Guards | Roles | Description |
|---|---|---|---|---|
| /users | POST | ThrottlerGuard, AuthGuard, RolesGuard | ADMIN | Register new user |
| /users | GET | ThrottlerGuard, AuthGuard, RolesGuard | ADMIN | List users (paginated, filtered) |
| /users/me | GET | ThrottlerGuard, AuthGuard | Any authenticated | Get own profile |
| /users/:id | GET | ThrottlerGuard, AuthGuard, RolesGuard | ADMIN | Get user by ID |
| /users/:id/deactivate | PATCH | ThrottlerGuard, AuthGuard, RolesGuard | ADMIN | Deactivate user |
| /users/:id/activate | PATCH | ThrottlerGuard, AuthGuard, RolesGuard | ADMIN | Activate/unlock user |
| /users/:id/role | PATCH | ThrottlerGuard, AuthGuard, RolesGuard | ADMIN | Change user role |

**Important**: `GET /users/me` must be defined before `GET /users/:id` in the controller to prevent NestJS from matching "me" as an `:id` parameter.

**UsersService Methods**:

| Method | Description |
|---|---|
| create(dto) | Validate email uniqueness, hash default password, create user |
| findAll(filter) | Paginated user listing with filters (active, role, search) |
| findById(id) | Find user by ID (exclude soft-deleted) |
| findByEmail(email) | Find user by email (for auth) |
| deactivate(id, adminId) | Set active=false, invalidate sessions (via AuthService) |
| activate(id, adminId) | Set active=true, reset lockout (via AuthService) |
| changeRole(id, newRole, adminId) | Update role, invalidate sessions (via AuthService), log event |
| getProfile(userId) | Return user profile (from request context) |
| updatePassword(id, hashedPassword) | Update passwordHash field |
| clearPasswordChangeFlag(id) | Set requiresPasswordChange=false |

**Cross-Module Dependency**: UsersService injects AuthService for session invalidation on deactivation/role change.

---

### 3. CategoriesModule

**Purpose**: Category CRUD and deactivation.

**Imports**: AuthModule (for AuthGuard, RolesGuard, decorators)

| Component | Type | Responsibility |
|---|---|---|
| CategoriesController | Controller | Category CRUD endpoints |
| CategoriesService | Service | Category creation, update, deactivation, listing |
| CreateCategoryDto | DTO | name (IsNotEmpty, MaxLength 100), description? (IsOptional, MaxLength 500) |
| UpdateCategoryDto | DTO | name (IsNotEmpty, MaxLength 100), description? (IsOptional, MaxLength 500) |

**CategoriesController Route Details**:

| Route | Method | Guards | Roles | Description |
|---|---|---|---|---|
| /categories | GET | ThrottlerGuard, AuthGuard, RolesGuard | Any authenticated | List categories (active only for non-admins) |
| /categories | POST | ThrottlerGuard, AuthGuard, RolesGuard | ADMIN | Create category |
| /categories/:id | PUT | ThrottlerGuard, AuthGuard, RolesGuard | ADMIN | Update category (full replace) |
| /categories/:id/deactivate | PATCH | ThrottlerGuard, AuthGuard, RolesGuard | ADMIN | Deactivate category |

**CategoriesService Methods**:

| Method | Description |
|---|---|
| create(dto) | Check case-insensitive name uniqueness, create with campaignId=null |
| findAll(userRole) | Return all active categories for non-admins, all (including inactive) for admins |
| update(id, dto) | Check case-insensitive name uniqueness (excluding self), update |
| deactivate(id) | Set active=false |

---

## Module Dependency Graph

```
AppModule
  imports:
    - ConfigModule.forRoot({ isGlobal: true })     [Unit 0]
    - ScheduleModule.forRoot()                      [Unit 0]
    - ThrottlerModule.forRoot([...])                [Unit 0]
    - PrismaModule (global)                         [Unit 0]
    - LoggerModule.forRoot()                        [Unit 0]
    - CommonModule                                  [Unit 0]
    - HealthModule                                  [Unit 0]
    - AuthModule                                    [Unit 1 - NEW]
    - UsersModule                                   [Unit 1 - NEW]
    - CategoriesModule                              [Unit 1 - NEW]
```

### Inter-Module Dependencies (Unit 1)
```
AuthModule
  +-- exports: AuthGuard, RolesGuard, decorators
  +-- injects: PrismaService (global), ConfigService (global), Logger

UsersModule
  +-- imports: AuthModule (for guards + decorators)
  +-- injects: PrismaService (global), AuthService (for session invalidation), Logger

CategoriesModule
  +-- imports: AuthModule (for guards + decorators)
  +-- injects: PrismaService (global), Logger
```

### Circular Dependency Prevention
- UsersService depends on AuthService (for session invalidation)
- AuthService does NOT depend on UsersService (user queries done directly via PrismaService)
- No circular dependency exists

---

## File Structure (Unit 1)

```
backend/src/
  auth/
    auth.module.ts
    auth.controller.ts
    auth.service.ts
    guards/
      auth.guard.ts
      roles.guard.ts
    decorators/
      public.decorator.ts
      roles.decorator.ts
      current-user.decorator.ts
      current-session-id.decorator.ts
    dto/
      login.dto.ts
      change-password.dto.ts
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

**Total new files**: 20 source files (excluding tests)

---

## Prisma Schema Changes Summary

### New Model: LoginAttempt
- Fields: id, email, success, ipAddress?, createdAt
- Indexes: email, createdAt, composite (email, success, createdAt)

### Modified Model: Category
- New field: campaignId (optional FK to Campaign)
- New index: campaignId
- New relation: Campaign? @relation

### Migration Required
A new Prisma migration must be created before Unit 1 code can run:
```
npx prisma migrate dev --name add-login-attempt-and-category-campaign
```
