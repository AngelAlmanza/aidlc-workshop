# Code Generation Plan — Unit 1: Auth, Users, Admin

## Unit Context
- **Stories**: US-01 to US-07, US-27, US-28 (9 stories)
- **Modules**: AuthModule, UsersModule, CategoriesModule
- **Dependencies**: Unit 0 (Prisma schema, CommonModule, PrismaModule, HealthModule, ThrottlerModule)
- **Database Changes**: New LoginAttempt model, Category.campaignId optional FK
- **Design Artifacts**: functional-design/, nfr-design/, infrastructure-design/

## Code Location
- **Application code**: `backend/src/` (existing NestJS project from Unit 0)
- **Prisma schema**: `backend/prisma/schema.prisma` (modify existing)
- **Tests**: `backend/src/**/*.spec.ts` (co-located with source)
- **Documentation**: `aidlc-docs/construction/auth-users-admin/code/`

## Story Traceability
| Step | Stories Covered |
|---|---|
| Steps 1-2 | Foundation (all stories) |
| Steps 3-5 | US-01, US-03, US-04, US-05 (Auth) |
| Step 6 | US-01, US-04 (Brute-force, lockout) |
| Steps 7-8 | US-01, US-04 (Guards, decorators — RBAC) |
| Steps 9-11 | US-02, US-06, US-07 (User management) |
| Steps 12-13 | US-27 (Categories) |
| Step 14 | US-01 to US-07, US-27 (Integration wiring) |
| Step 15 | All stories (Unit tests) |
| Step 16 | All stories (Documentation) |

---

## Execution Steps

### Step 1: Prisma Schema Update and Migration
- [x] Add `LoginAttempt` model to `backend/prisma/schema.prisma`
- [x] Add `campaignId` optional FK to `Category` model
- [x] Add `categories` relation to `Campaign` model
- [x] Add `ScheduleModule` dependency: install `@nestjs/schedule`
- [x] Update `backend/src/config/env.validation.ts` with Unit 1 env vars (BCRYPT_SALT_ROUNDS, MAX_LOGIN_ATTEMPTS, DEFAULT_USER_PASSWORD, SESSION_CLEANUP_CRON)
- [x] Update `backend/.env.example` with Unit 1 variables

### Step 2: Auth Module — DTOs and Interfaces
- [x] Create `backend/src/auth/dto/login.dto.ts` (LoginDto)
- [x] Create `backend/src/auth/dto/change-password.dto.ts` (ChangePasswordDto)
- [x] Create `backend/src/auth/dto/session-response.dto.ts` (SessionResponse, UserProfile types)

### Step 3: Auth Module — Service (Core Auth Logic)
- [x] Create `backend/src/auth/auth.service.ts`
  - validateCredentials (lockout check, user lookup, bcrypt compare, timing attack prevention)
  - createSession (token generation, DB persist)
  - invalidateSession (single session delete)
  - invalidateAllUserSessions (bulk delete)
  - invalidateAllUserSessionsExcept (selective delete for password change)
  - isAccountLocked (consecutive failure counting)
  - trackLoginAttempt (create LoginAttempt record)
  - changePassword (first-login and regular flows)
  - cleanupExpiredSessions (cron job)

### Step 4: Auth Module — Controller
- [x] Create `backend/src/auth/auth.controller.ts`
  - POST /auth/login (public, rate limited)
  - POST /auth/logout (authenticated)
  - POST /auth/change-password (authenticated, allowed when passwordChangeRequired)

### Step 5: Auth Module — Guards and Decorators
- [x] Create `backend/src/auth/guards/auth.guard.ts` (AuthGuard — session validation, password change enforcement)
- [x] Create `backend/src/auth/guards/roles.guard.ts` (RolesGuard — metadata-based role check)
- [x] Create `backend/src/auth/decorators/public.decorator.ts` (@Public)
- [x] Create `backend/src/auth/decorators/roles.decorator.ts` (@Roles)
- [x] Create `backend/src/auth/decorators/current-user.decorator.ts` (@CurrentUser)
- [x] Create `backend/src/auth/decorators/current-session-id.decorator.ts` (@CurrentSessionId)

### Step 6: Auth Module — Module Registration
- [x] Create `backend/src/auth/auth.module.ts` (imports, providers, exports)
- [x] Update `backend/src/app.module.ts` to import AuthModule and ScheduleModule

### Step 7: Users Module — DTOs
- [x] Create `backend/src/users/dto/create-user.dto.ts` (CreateUserDto)
- [x] Create `backend/src/users/dto/user-filter.dto.ts` (UserFilterDto)
- [x] Create `backend/src/users/dto/change-role.dto.ts` (ChangeRoleDto)

### Step 8: Users Module — Service
- [x] Create `backend/src/users/users.service.ts`
  - create (hash default password, validate email uniqueness, create user)
  - findAll (paginated, filtered by active/role/search)
  - findById (exclude soft-deleted)
  - findByEmail (for auth)
  - deactivate (set active=false, invalidate sessions via AuthService)
  - activate (set active=true, reset lockout via AuthService)
  - changeRole (update role, invalidate sessions, log event)
  - getProfile (return user from context)
  - updatePassword (update passwordHash)
  - clearPasswordChangeFlag (set requiresPasswordChange=false)

### Step 9: Users Module — Controller
- [x] Create `backend/src/users/users.controller.ts`
  - POST /users (Admin — register user)
  - GET /users (Admin — list paginated)
  - GET /users/me (Any authenticated — own profile)
  - GET /users/:id (Admin — get user)
  - PATCH /users/:id/deactivate (Admin)
  - PATCH /users/:id/activate (Admin)
  - PATCH /users/:id/role (Admin)

### Step 10: Users Module — Module Registration
- [x] Create `backend/src/users/users.module.ts`
- [x] Update `backend/src/app.module.ts` to import UsersModule

### Step 11: Categories Module — DTOs
- [x] Create `backend/src/categories/dto/create-category.dto.ts` (CreateCategoryDto)
- [x] Create `backend/src/categories/dto/update-category.dto.ts` (UpdateCategoryDto)

### Step 12: Categories Module — Service
- [x] Create `backend/src/categories/categories.service.ts`
  - create (case-insensitive uniqueness check, create with campaignId=null)
  - findAll (active only for non-admins, all for admins)
  - update (case-insensitive uniqueness excluding self, full replace)
  - deactivate (set active=false)

### Step 13: Categories Module — Controller and Module
- [x] Create `backend/src/categories/categories.controller.ts`
  - GET /categories (Any authenticated)
  - POST /categories (Admin)
  - PUT /categories/:id (Admin)
  - PATCH /categories/:id/deactivate (Admin)
- [x] Create `backend/src/categories/categories.module.ts`
- [x] Update `backend/src/app.module.ts` to import CategoriesModule

### Step 14: Dockerfile and Configuration Updates
- [x] Create `backend/Dockerfile` (multi-stage build, node:20-alpine)
- [x] Add `@auth/`, `@users/`, `@categories/` path aliases to `jest` config in `package.json`
- [ ] Add `@auth/`, `@users/`, `@categories/` path aliases to `tsconfig.json` (if applicable)

### Step 15: Unit Tests
- [x] Create `backend/src/auth/auth.service.spec.ts` (login, logout, password change, lockout, session cleanup)
- [x] Create `backend/src/auth/auth.controller.spec.ts` (endpoint routing, response format)
- [x] Create `backend/src/auth/guards/auth.guard.spec.ts` (token extraction, session validation, password change enforcement)
- [x] Create `backend/src/auth/guards/roles.guard.spec.ts` (role checking, metadata reflection)
- [x] Create `backend/src/users/users.service.spec.ts` (CRUD, deactivation, role change, session invalidation)
- [x] Create `backend/src/users/users.controller.spec.ts` (endpoint routing, guard application)
- [x] Create `backend/src/categories/categories.service.spec.ts` (CRUD, case-insensitive uniqueness, deactivation)
- [x] Create `backend/src/categories/categories.controller.spec.ts` (endpoint routing, guard application)

### Step 16: Code Generation Summary
- [x] Create `aidlc-docs/construction/auth-users-admin/code/code-generation-summary.md`
  - List all created/modified files
  - Story coverage mapping
  - Security compliance summary
  - Migration instructions

---

## Summary
- **Total steps**: 16
- **New files**: ~30 source files + 8 test files + 1 Dockerfile + 1 documentation
- **Modified files**: schema.prisma, app.module.ts, env.validation.ts, .env.example, package.json
- **Stories covered**: US-01 to US-07, US-27, US-28 (9 stories, 100% coverage)
