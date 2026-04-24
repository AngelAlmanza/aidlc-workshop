# Unit Test Execution — Unit 1: Auth, Users, Admin

## Run All Unit Tests
```bash
cd backend
npm test
```

## Run Unit 1 Tests Only
```bash
# Auth module tests
npx jest --testPathPattern="src/auth" --verbose

# Users module tests
npx jest --testPathPattern="src/users" --verbose

# Categories module tests
npx jest --testPathPattern="src/categories" --verbose
```

## Test Suites (8 files)

### Auth Service Tests (`auth.service.spec.ts`)
| Test | Description |
|---|---|
| isAccountLocked — no attempts | Returns false when no login attempts exist |
| isAccountLocked — 5 failures | Returns true when 5 consecutive failures |
| isAccountLocked — failures after success | Counts only failures after last success |
| validateCredentials — locked | Throws UnauthorizedException when locked |
| validateCredentials — not found | Throws UnauthorizedException when user not found |
| validateCredentials — inactive | Throws UnauthorizedException when user inactive |
| validateCredentials — success | Creates session on valid credentials |
| changePassword — wrong current | Throws BadRequestException on wrong current password |
| changePassword — first login | Skips current password check on first login |
| changePassword — same password | Throws BadRequestException when new = current |
| invalidateAllUserSessions | Deletes all sessions for user |
| invalidateAllUserSessionsExcept | Deletes all except current session |
| trackLoginAttempt | Creates LoginAttempt record |

### Auth Controller Tests (`auth.controller.spec.ts`)
| Test | Description |
|---|---|
| login | Calls validateCredentials and returns session |
| logout | Calls invalidateSession |
| changePassword | Calls changePassword and returns success message |

### Auth Guard Tests (`auth.guard.spec.ts`)
| Test | Description |
|---|---|
| Public routes | Allows @Public() decorated routes |
| No token | Throws UnauthorizedException when no token |
| Invalid token | Throws UnauthorizedException when token not in DB |
| Expired session | Throws UnauthorizedException and deletes expired session |
| Password change required | Throws ForbiddenException on non-password-change routes |
| Password change route allowed | Allows /auth/change-password when password change required |
| Attaches user and sessionId | Sets request.user and request.sessionId on success |

### Roles Guard Tests (`roles.guard.spec.ts`)
| Test | Description |
|---|---|
| No roles metadata | Allows any authenticated user |
| Empty roles array | Allows any authenticated user |
| Matching role | Allows when user role matches |
| Multiple roles | Allows when user role is in list |
| Non-matching role | Throws ForbiddenException |
| No user | Throws ForbiddenException |

### Users Service Tests (`users.service.spec.ts`)
| Test | Description |
|---|---|
| create — success | Creates user with hashed default password |
| create — duplicate email | Throws ConflictException |
| deactivate — success | Sets active=false and invalidates sessions |
| deactivate — self | Throws BadRequestException |
| deactivate — not found | Throws NotFoundException |
| changeRole — success | Updates role and invalidates sessions |
| changeRole — self | Throws BadRequestException |
| changeRole — same role | Throws BadRequestException |
| activate — success | Sets active=true and resets lockout |
| findAll — paginated | Returns paginated user list |

### Users Controller Tests (`users.controller.spec.ts`)
| Test | Description |
|---|---|
| registerUser | Creates user and returns success response |
| getProfile | Returns user profile |
| deactivateUser | Calls deactivate service |
| changeUserRole | Calls changeRole service |

### Categories Service Tests (`categories.service.spec.ts`)
| Test | Description |
|---|---|
| create — success | Creates category |
| create — duplicate name | Throws ConflictException (case-insensitive) |
| findAll — non-admin | Returns active categories only |
| findAll — admin | Returns all categories |
| update — success | Updates category |
| update — name conflict | Throws ConflictException |
| update — not found | Throws NotFoundException |
| deactivate — success | Sets active=false |
| deactivate — not found | Throws NotFoundException |

### Categories Controller Tests (`categories.controller.spec.ts`)
| Test | Description |
|---|---|
| listCategories | Returns categories |
| createCategory | Creates and returns category |
| updateCategory | Updates and returns category |
| deactivateCategory | Deactivates category |

## Expected Results
- Total test suites: 8
- Total tests: ~45
- All tests should pass
- Coverage target: > 80% for services and guards

## Run with Coverage
```bash
npm run test:cov
```
Coverage report generated at `backend/coverage/`.
