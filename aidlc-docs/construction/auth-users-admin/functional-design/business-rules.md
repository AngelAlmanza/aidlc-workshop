# Business Rules — Unit 1: Auth, Users, Admin

## Authentication Rules

### Login
| Rule | Description | Enforcement |
|---|---|---|
| BR-AUTH-01 | User must provide valid email and password to log in | Application-level (AuthService.validateCredentials) |
| BR-AUTH-02 | Deactivated users (active=false) cannot log in | Application-level check before session creation |
| BR-AUTH-03 | Soft-deleted users (deletedAt != null) cannot log in | Application-level check before session creation |
| BR-AUTH-04 | Successful login creates a new Session record with unique token and expiry | Application-level (AuthService.createSession) |
| BR-AUTH-05 | Session token is cryptographically random (crypto.randomBytes(32).toString('hex')) | Application-level generation |
| BR-AUTH-06 | Session expiry is set to current time + SESSION_EXPIRY_HOURS (default: 8 hours) | Application-level, env-configurable |
| BR-AUTH-07 | On successful login, record LoginAttempt with success=true and reset consecutive failure count context | Application-level (AuthService.trackLoginAttempt) |
| BR-AUTH-08 | On failed login, record LoginAttempt with success=false | Application-level (AuthService.trackLoginAttempt) |
| BR-AUTH-09 | If user requires password change (requiresPasswordChange=true), login response includes flag; frontend must redirect to password change screen | Application-level response flag |

### Brute-Force Protection (Permanent Lockout)
| Rule | Description | Enforcement |
|---|---|---|
| BR-BF-01 | After 5 consecutive failed login attempts for an email, the account is permanently locked | Application-level (AuthService.isAccountLocked) |
| BR-BF-02 | Locked accounts cannot log in until an admin unlocks them | Application-level check in login flow |
| BR-BF-03 | Consecutive failures are determined by counting LoginAttempt records with success=false after the last success=true record for that email | Application-level query |
| BR-BF-04 | A successful login resets the consecutive failure count (the next failure starts from 0) | Implicit — query counts failures after last success |
| BR-BF-05 | Admin unlocks an account by setting User.active=true (if deactivated due to lockout) or by a dedicated unlock action | Application-level (UsersService) |
| BR-BF-06 | Lockout check applies even if the email does not correspond to an existing user (prevents user enumeration) | Application-level — always check LoginAttempt table |
| BR-BF-07 | Login error message must be generic: "Invalid credentials or account locked" — never reveal whether email exists or account is locked | Application-level response |

### Logout
| Rule | Description | Enforcement |
|---|---|---|
| BR-LOGOUT-01 | Logout deletes the current session record from the database | Application-level (AuthService.invalidateSession) |
| BR-LOGOUT-02 | After logout, the session token is no longer valid for any request | Implicit — session row deleted |

### Session Validation
| Rule | Description | Enforcement |
|---|---|---|
| BR-SESS-01 | Every authenticated request must include a valid session token (via Authorization header or cookie) | AuthGuard middleware |
| BR-SESS-02 | Session is valid only if: token exists in DB AND expiresAt > current time AND user.active=true AND user.deletedAt IS NULL | AuthGuard validation |
| BR-SESS-03 | Invalid or expired sessions return 401 Unauthorized | AuthGuard response |
| BR-SESS-04 | Session validation loads the full User object and attaches it to the request context | AuthGuard behavior |

---

## Password Rules

### First Login Password Change
| Rule | Description | Enforcement |
|---|---|---|
| BR-PWD-01 | Users with requiresPasswordChange=true must change their password before accessing any other feature | Application-level guard + frontend redirect |
| BR-PWD-02 | The password change endpoint is the only endpoint accessible when requiresPasswordChange=true (besides logout) | Application-level guard |
| BR-PWD-03 | After successful password change on first login, requiresPasswordChange is set to false | Application-level (UsersService.clearPasswordChangeFlag) |
| BR-PWD-04 | First login password change does not require providing the current password (user knows only the default) | Application-level — skip currentPassword validation when requiresPasswordChange=true |

### Regular Password Change
| Rule | Description | Enforcement |
|---|---|---|
| BR-PWD-05 | User must provide correct current password to change password | Application-level (AuthService — bcrypt compare) |
| BR-PWD-06 | New password must be minimum 8 characters | Application-level validation (ChangePasswordDto) |
| BR-PWD-07 | New password must not be the same as the current password | Application-level comparison |
| BR-PWD-08 | Password is stored as bcrypt hash with cost factor >= 10 | Application-level (bcrypt.hash) |
| BR-PWD-09 | If logoutOtherSessions=true in ChangePasswordDto, invalidate all sessions except the current one | Application-level (AuthService.invalidateAllUserSessionsExcept) |
| BR-PWD-10 | If logoutOtherSessions=false (default), existing sessions remain valid after password change | No action needed |

---

## User Management Rules

### User Registration (Admin Only)
| Rule | Description | Enforcement |
|---|---|---|
| BR-USER-01 | Only admins can register new users | RBAC guard (RolesGuard — ADMIN role required) |
| BR-USER-02 | Email must be unique across all users including soft-deleted | Application-level check + unique DB constraint |
| BR-USER-03 | New users are created with the fixed default password "ChangeMe123!" (bcrypt-hashed) | Application-level (UsersService.create) |
| BR-USER-04 | New users have requiresPasswordChange=true | Schema default |
| BR-USER-05 | New users have active=true | Schema default |
| BR-USER-06 | Role must be one of: EMPLOYEE, PANEL_MEMBER, ADMIN | Enum validation |
| BR-USER-07 | Email must be valid format | DTO validation (class-validator @IsEmail) |
| BR-USER-08 | Name must be non-empty, max 100 characters | DTO validation |

### User Deactivation (Admin Only)
| Rule | Description | Enforcement |
|---|---|---|
| BR-USER-09 | Only admins can deactivate users | RBAC guard |
| BR-USER-10 | Deactivation sets User.active=false | Application-level (UsersService.deactivate) |
| BR-USER-11 | Deactivation immediately invalidates ALL active sessions for the user | Application-level (AuthService.invalidateAllUserSessions) |
| BR-USER-12 | Deactivated users cannot log in (checked at login time) | Application-level (BR-AUTH-02) |
| BR-USER-13 | Admin cannot deactivate their own account | Application-level check |
| BR-USER-14 | Deactivation is reversible — admin can reactivate by setting active=true | Application-level (UsersService.activate) |

### Role Change (Admin Only)
| Rule | Description | Enforcement |
|---|---|---|
| BR-USER-15 | Only admins can change user roles | RBAC guard |
| BR-USER-16 | Role change immediately invalidates ALL active sessions for the affected user | Application-level (AuthService.invalidateAllUserSessions) |
| BR-USER-17 | Admin cannot change their own role | Application-level check |
| BR-USER-18 | Previous actions (ideas, evaluations, comments) remain associated with the user regardless of role change | No cascade — FK references preserved |
| BR-USER-19 | Role change is logged with timestamp and admin who made the change | Application-level audit logging |

### User Listing and Profile
| Rule | Description | Enforcement |
|---|---|---|
| BR-USER-20 | Admin can list all users with filters (active/deactivated, role, search) | RBAC guard + query filters |
| BR-USER-21 | User listing excludes soft-deleted users (deletedAt IS NOT NULL) | Application-level WHERE clause |
| BR-USER-22 | User listing supports pagination (page, limit) | Application-level (PaginatedResponse) |
| BR-USER-23 | Any authenticated user can view their own profile via GET /users/me | AuthGuard only (no role restriction) |
| BR-USER-24 | Profile response excludes passwordHash | Application-level field selection |

---

## RBAC Rules

### Role-Based Access Control
| Rule | Description | Enforcement |
|---|---|---|
| BR-RBAC-01 | RolesGuard checks the user's role from the request context against the required roles for the endpoint | Custom NestJS guard |
| BR-RBAC-02 | Roles are defined per-endpoint using a custom @Roles() decorator | NestJS metadata decorator |
| BR-RBAC-03 | If user's role is not in the allowed roles list, return 403 Forbidden | RolesGuard response |
| BR-RBAC-04 | AuthGuard must execute before RolesGuard (authentication before authorization) | Guard execution order |
| BR-RBAC-05 | Public endpoints (login) bypass both AuthGuard and RolesGuard | @Public() decorator |

### Route Protection Matrix
| Endpoint | Method | Allowed Roles |
|---|---|---|
| /auth/login | POST | Public (no auth) |
| /auth/logout | POST | Any authenticated |
| /auth/change-password | POST | Any authenticated |
| /users | POST | ADMIN |
| /users | GET | ADMIN |
| /users/:id | GET | ADMIN |
| /users/:id/deactivate | PATCH | ADMIN |
| /users/:id/activate | PATCH | ADMIN |
| /users/:id/role | PATCH | ADMIN |
| /users/me | GET | Any authenticated |
| /categories | POST | ADMIN |
| /categories | GET | Any authenticated |
| /categories/:id | PUT | ADMIN |
| /categories/:id/deactivate | PATCH | ADMIN |

---

## Category Management Rules

### Category CRUD
| Rule | Description | Enforcement |
|---|---|---|
| BR-CAT-01 | Only admins can create, update, and deactivate categories | RBAC guard |
| BR-CAT-02 | Category name must be unique (case-insensitive comparison recommended) | Application-level check + unique DB constraint |
| BR-CAT-03 | Category name max 100 characters, non-empty | DTO validation |
| BR-CAT-04 | Category description is optional, max 500 characters | DTO validation |
| BR-CAT-05 | Deactivation sets Category.active=false | Application-level (CategoriesService.deactivate) |
| BR-CAT-06 | Deactivated categories are not shown in idea submission dropdowns | Application-level filter (activeOnly=true for non-admin views) |
| BR-CAT-07 | Categories with associated ideas cannot be hard-deleted, only deactivated | Application-level check (count ideas referencing category) |
| BR-CAT-08 | Any authenticated user can list categories (active only for non-admins, all for admins) | Application-level filter based on role |
| BR-CAT-09 | Category update uses PUT (full resource replacement: name + description) | Controller route definition |
| BR-CAT-10 | New categories are created with campaignId=null (global) | Application-level default |

---

## System Settings Rules (US-28 — Environment Variables Only)

| Rule | Description | Enforcement |
|---|---|---|
| BR-SYS-01 | System settings are managed via environment variables, not database | Env-based configuration |
| BR-SYS-02 | File upload max size: configurable via FILE_UPLOAD_MAX_SIZE_MB env var | @nestjs/config |
| BR-SYS-03 | Session timeout: configurable via SESSION_EXPIRY_HOURS env var | @nestjs/config |
| BR-SYS-04 | Changes to env vars require application restart | Standard Node.js behavior |
| BR-SYS-05 | US-28 admin UI for settings is deferred — no API endpoints for settings management in Unit 1 | Scope decision |
