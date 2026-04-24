# Business Logic Model — Unit 1: Auth, Users, Admin

## Overview
Unit 1 implements authentication, user management, RBAC, and category management. This document describes the detailed business logic flows, algorithms, and design decisions.

---

## 1. Authentication Flows

### 1.1 Login Flow

```
Input: email, password
```

```
Step 1: Check if email is locked (BR-BF-01)
  → Query LoginAttempt: count consecutive failures after last success for this email
  → If consecutiveFailures >= 5 → return error "Invalid credentials or account locked"

Step 2: Find user by email
  → Query User WHERE email = input.email AND deletedAt IS NULL
  → If not found → record failed LoginAttempt → return error "Invalid credentials or account locked"

Step 3: Check if user is active
  → If user.active = false → record failed LoginAttempt → return error "Invalid credentials or account locked"

Step 4: Verify password
  → bcrypt.compare(input.password, user.passwordHash)
  → If mismatch → record failed LoginAttempt → return error "Invalid credentials or account locked"

Step 5: Record successful login attempt
  → Create LoginAttempt { email, success: true }

Step 6: Create session
  → Generate token: crypto.randomBytes(32).toString('hex')
  → Calculate expiresAt: now() + SESSION_EXPIRY_HOURS
  → Create Session { userId: user.id, token, expiresAt }

Step 7: Return SessionResponse
  → { token, expiresAt, user: UserProfile, requiresPasswordChange: user.requiresPasswordChange }
```

**Error Handling**: All failure paths return the same generic error message to prevent user enumeration.

### 1.2 First Login Password Change Flow

```
Input: newPassword (no currentPassword required)
Precondition: user.requiresPasswordChange = true
```

```
Step 1: Validate new password
  → Length >= 8 characters
  → Must not equal the default password "ChangeMe123!"

Step 2: Hash new password
  → bcrypt.hash(newPassword, 10)

Step 3: Update user (transaction)
  → Set user.passwordHash = newHash
  → Set user.requiresPasswordChange = false

Step 4: Return success
```

### 1.3 Regular Password Change Flow

```
Input: currentPassword, newPassword, logoutOtherSessions (default: false)
Precondition: user.requiresPasswordChange = false
```

```
Step 1: Verify current password
  → bcrypt.compare(currentPassword, user.passwordHash)
  → If mismatch → return 400 "Current password is incorrect"

Step 2: Validate new password
  → Length >= 8 characters
  → Must not equal current password

Step 3: Hash new password
  → bcrypt.hash(newPassword, 10)

Step 4: Update user
  → Set user.passwordHash = newHash

Step 5: Handle session invalidation (if requested)
  → If logoutOtherSessions = true:
    → Delete all Session records WHERE userId = user.id AND id != currentSessionId

Step 6: Return success
```

### 1.4 Logout Flow

```
Input: sessionId (from request context)
```

```
Step 1: Delete session
  → Delete Session WHERE id = sessionId

Step 2: Return success (204 No Content)
```

---

## 2. Session Validation (AuthGuard)

### 2.1 Request Authentication Flow

```
Input: Authorization header or cookie containing session token
```

```
Step 1: Extract token
  → Parse from "Bearer <token>" header or session cookie
  → If no token → return 401 Unauthorized

Step 2: Look up session
  → Query Session WHERE token = extractedToken
  → If not found → return 401 Unauthorized

Step 3: Check session expiry
  → If session.expiresAt <= now() → delete session → return 401 Unauthorized

Step 4: Load user
  → Query User WHERE id = session.userId AND deletedAt IS NULL
  → If not found → delete session → return 401 Unauthorized

Step 5: Check user active status
  → If user.active = false → delete session → return 401 Unauthorized

Step 6: Check password change requirement
  → If user.requiresPasswordChange = true AND request path is NOT /auth/change-password AND NOT /auth/logout
    → return 403 "Password change required"

Step 7: Attach to request context
  → request.user = user
  → request.sessionId = session.id
```

---

## 3. Brute-Force Protection Algorithm

### 3.1 Lockout Check

```
Function: isAccountLocked(email: string): boolean
```

```
Step 1: Find the most recent successful login attempt for this email
  → Query LoginAttempt WHERE email = input.email AND success = true
    ORDER BY createdAt DESC LIMIT 1

Step 2: Count consecutive failures after last success
  → If no successful attempt exists:
    → Count ALL LoginAttempt WHERE email = input.email AND success = false
  → If successful attempt exists:
    → Count LoginAttempt WHERE email = input.email AND success = false
      AND createdAt > lastSuccess.createdAt

Step 3: Return consecutiveFailures >= 5
```

### 3.2 Admin Unlock

```
Function: unlockAccount(userId: string): void
```

```
Step 1: Set user.active = true (if it was deactivated due to lockout)

Step 2: Create a synthetic successful LoginAttempt for the user's email
  → This resets the consecutive failure count
  → LoginAttempt { email: user.email, success: true, ipAddress: 'admin-unlock' }
```

**Note**: The unlock action creates a synthetic success record so the lockout check (which counts failures after last success) resets to 0.

---

## 4. User Management Flows

### 4.1 Register User (Admin)

```
Input: name, email, role
Actor: Admin
```

```
Step 1: Validate input (DTO validation)
  → Email format, name non-empty, role valid enum

Step 2: Check email uniqueness
  → Query User WHERE email = input.email (including soft-deleted)
  → If exists → return 409 "Email already in use"

Step 3: Hash default password
  → bcrypt.hash("ChangeMe123!", 10)

Step 4: Create user
  → Create User { name, email, passwordHash, role, requiresPasswordChange: true, active: true }

Step 5: Return created user (excluding passwordHash)
```

### 4.2 Deactivate User (Admin)

```
Input: userId
Actor: Admin
```

```
Step 1: Validate target user exists and is not soft-deleted
  → Query User WHERE id = userId AND deletedAt IS NULL
  → If not found → return 404

Step 2: Prevent self-deactivation
  → If userId = currentAdmin.id → return 400 "Cannot deactivate your own account"

Step 3: Deactivate user
  → Set user.active = false

Step 4: Invalidate all sessions
  → Delete all Session WHERE userId = userId

Step 5: Return success
```

### 4.3 Activate User (Admin — Unlock/Reactivate)

```
Input: userId
Actor: Admin
```

```
Step 1: Validate target user exists and is not soft-deleted
  → Query User WHERE id = userId AND deletedAt IS NULL
  → If not found → return 404

Step 2: Activate user
  → Set user.active = true

Step 3: Reset lockout (create synthetic success LoginAttempt)
  → Create LoginAttempt { email: user.email, success: true, ipAddress: 'admin-unlock' }

Step 4: Return success
```

### 4.4 Change User Role (Admin)

```
Input: userId, newRole
Actor: Admin
```

```
Step 1: Validate target user exists and is active
  → Query User WHERE id = userId AND deletedAt IS NULL
  → If not found → return 404

Step 2: Prevent self-role-change
  → If userId = currentAdmin.id → return 400 "Cannot change your own role"

Step 3: Validate role is different
  → If user.role = newRole → return 400 "User already has this role"

Step 4: Update role
  → Set user.role = newRole

Step 5: Invalidate all sessions
  → Delete all Session WHERE userId = userId

Step 6: Log role change (structured log entry)
  → Log: { action: 'ROLE_CHANGE', userId, fromRole: oldRole, toRole: newRole, changedBy: admin.id, timestamp }

Step 7: Return success
```

### 4.5 List Users (Admin)

```
Input: UserFilterDto { active?, role?, search?, page, limit }
Actor: Admin
```

```
Step 1: Build query
  → Base: WHERE deletedAt IS NULL
  → If active is provided: AND active = input.active
  → If role is provided: AND role = input.role
  → If search is provided: AND (name ILIKE '%search%' OR email ILIKE '%search%')

Step 2: Count total matching records

Step 3: Fetch paginated results
  → ORDER BY createdAt DESC
  → OFFSET (page - 1) * limit
  → LIMIT limit

Step 4: Return PaginatedResponse<User>
  → { data: users (excluding passwordHash), meta: { total, page, limit, totalPages } }
```

### 4.6 Get User Profile (Self)

```
Input: userId (from request context)
Actor: Any authenticated user
```

```
Step 1: Return user from request context (already loaded by AuthGuard)
  → Exclude passwordHash
  → Return UserProfile
```

---

## 5. RBAC Implementation

### 5.1 Guard Execution Order

```
Request → AuthGuard → RolesGuard → Controller
```

1. **AuthGuard**: Validates session, loads user, attaches to request
2. **RolesGuard**: Checks user.role against endpoint's required roles

### 5.2 Decorator Pattern

```
@Public()           → Bypasses both AuthGuard and RolesGuard
@Roles(Role.ADMIN)  → Requires ADMIN role
@Roles(Role.ADMIN, Role.PANEL_MEMBER) → Requires ADMIN or PANEL_MEMBER
(no decorator)      → Requires authentication only (any role)
```

### 5.3 Guard Implementation Logic

**AuthGuard**:
```
Step 1: Check for @Public() metadata → if present, skip auth
Step 2: Extract token from request
Step 3: Validate session (see Section 2.1)
Step 4: Attach user and sessionId to request
```

**RolesGuard**:
```
Step 1: Check for @Public() metadata → if present, skip
Step 2: Read @Roles() metadata from handler
Step 3: If no @Roles() metadata → allow (authentication-only endpoint)
Step 4: If user.role is in required roles → allow
Step 5: Otherwise → return 403 Forbidden
```

### 5.4 Global Guard Registration

Both guards are registered globally in AppModule:
- AuthGuard as APP_GUARD (executes first)
- RolesGuard as APP_GUARD (executes second)

This means all endpoints require authentication by default. Only endpoints decorated with @Public() are exempt.

---

## 6. Category Management Flows

### 6.1 Create Category (Admin)

```
Input: name, description?
Actor: Admin
```

```
Step 1: Validate input (DTO validation)

Step 2: Check name uniqueness (case-insensitive)
  → Query Category WHERE LOWER(name) = LOWER(input.name) AND deletedAt IS NULL
  → If exists → return 409 "Category name already exists"

Step 3: Create category
  → Create Category { name, description, active: true, campaignId: null }

Step 4: Return created category wrapped in ApiResponse
```

### 6.2 Update Category (Admin)

```
Input: categoryId, name, description?
Actor: Admin
```

```
Step 1: Find category
  → Query Category WHERE id = categoryId AND deletedAt IS NULL
  → If not found → return 404

Step 2: Check name uniqueness (excluding self)
  → Query Category WHERE LOWER(name) = LOWER(input.name) AND id != categoryId AND deletedAt IS NULL
  → If exists → return 409 "Category name already exists"

Step 3: Update category
  → Set name = input.name, description = input.description

Step 4: Return updated category wrapped in ApiResponse
```

### 6.3 Deactivate Category (Admin)

```
Input: categoryId
Actor: Admin
```

```
Step 1: Find category
  → Query Category WHERE id = categoryId AND deletedAt IS NULL
  → If not found → return 404

Step 2: Deactivate
  → Set category.active = false

Step 3: Return success wrapped in ApiResponse
```

### 6.4 List Categories

```
Input: activeOnly (query param, default based on role)
Actor: Any authenticated user
```

```
Step 1: Build query
  → Base: WHERE deletedAt IS NULL
  → If caller is not ADMIN: AND active = true
  → If caller is ADMIN and activeOnly param is true: AND active = true

Step 2: Fetch all matching categories
  → ORDER BY name ASC

Step 3: Return categories wrapped in ApiResponse
```

---

## 7. Password Change Endpoint Logic (Unified)

The `POST /auth/change-password` endpoint handles both first-login and regular password changes:

```
Step 1: Determine mode
  → If request.user.requiresPasswordChange = true → FIRST_LOGIN mode
  → Otherwise → REGULAR mode

Step 2: Validate based on mode
  → FIRST_LOGIN: Only newPassword required, skip currentPassword validation
  → REGULAR: Both currentPassword and newPassword required

Step 3: Execute appropriate flow
  → FIRST_LOGIN: Section 1.2
  → REGULAR: Section 1.3
```

---

## 8. Environment Variables (Unit 1 Additions)

| Variable | Purpose | Default |
|---|---|---|
| BCRYPT_SALT_ROUNDS | bcrypt cost factor | 10 |
| MAX_LOGIN_ATTEMPTS | Consecutive failures before lockout | 5 |
| DEFAULT_USER_PASSWORD | Default password for new users | ChangeMe123! |
| FILE_UPLOAD_MAX_SIZE_MB | Max file upload size in MB | 10 |

These extend the Unit 0 environment variable schema.

---

## 9. Prisma Schema Changes Required

### New Model: LoginAttempt
```
model LoginAttempt {
  id        String   @id @default(cuid())
  email     String
  success   Boolean
  ipAddress String?
  createdAt DateTime @default(now()) @db.Timestamp(0)

  @@index([email])
  @@index([createdAt])
  @@index([email, success, createdAt])
}
```

### Modified Model: Category
```
// Add optional campaignId FK
campaignId String?   @map("campaign_id")
campaign   Campaign? @relation(fields: [campaignId], references: [id])

@@index([campaignId])
```

### Migration Note
A new Prisma migration is required for Unit 1 to add the LoginAttempt model and the Category.campaignId field.
