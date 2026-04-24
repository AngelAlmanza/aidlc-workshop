# Functional Design Plan — Unit 1: Auth, Users, Admin

## Plan Overview
Design detailed business logic for authentication, user management, admin features, and category management.

## Unit Context
- **Stories**: US-01 to US-07, US-27, US-28 (9 stories)
- **Modules**: AuthModule, UsersModule, CommonModule (RBAC guards, complete)
- **Dependencies**: Unit 0 (Prisma schema, project scaffolding, CommonModule partial)

---

## Clarifying Questions

### Q1: Brute-Force Protection Strategy
US-01 and US-04 require brute-force protection after 5 consecutive failures. How should lockout work?

A) Temporary lockout — account locked for 15 minutes after 5 failures, then auto-unlocks
B) Progressive delay — increasing wait time between attempts (1s, 2s, 4s, 8s, 16s) after each failure
C) Permanent lockout — admin must manually unlock the account
D) Temporary lockout (15 min) + email notification to admin on lockout

[Answer]: C

### Q2: Session Invalidation on Password Change
US-05 says existing sessions remain valid after password change. Should we also offer an option to invalidate all other sessions?

A) Keep as specified — sessions remain valid after password change (simplest)
B) Invalidate all other sessions except the current one on password change
C) Give the user a choice: "Log out of all other devices?" checkbox during password change

[Answer]: C

### Q3: Default Password for New Users
US-02 says a default password is assigned. Should it be:

A) A fixed default password (e.g., `ChangeMe123!`) for all new users — same as admin seed
B) A randomly generated password displayed to the admin once (admin shares it with the user)
C) A fixed default password configurable via system settings (US-28)

[Answer]: A

### Q4: Category Scope
US-27 AC#5 mentions "categories are available across all campaigns unless campaign-specific categories are defined." Should Unit 1 implement campaign-specific categories?

A) No — categories are global only. Campaign-specific categories deferred or dropped
B) Yes — add a many-to-many relationship between Campaign and Category
C) Global categories only, but add a `campaignId` optional FK on Category for future use

[Answer]: C

### Q5: System Settings Storage (US-28)
US-28 is "Could Have" priority. How should system settings be stored?

A) A `SystemSetting` table with key-value pairs (e.g., `file_upload_max_size_mb: 10`)
B) Environment variables only — no database settings table
C) Include the `SystemSetting` table in the schema but defer the admin UI/API to a later unit or skip

[Answer]: B

### Q6: Password Validation Rules
US-03 AC#3 mentions "checked against breached password lists." How should this be implemented?

A) Use the Have I Been Pwned API (k-anonymity model) to check passwords against breached lists
B) Use a local dictionary of common/weak passwords (top 10,000 list) — no external API call
C) Minimum length (8 chars) only — skip breached password check for this version

[Answer]: C

---

## Execution Plan

### Phase 1: Authentication Business Logic
- [x] Design login flow (credential validation, session creation, brute-force tracking)
- [x] Design first-login forced password change flow
- [x] Design password change flow (regular)
- [x] Design logout flow (session invalidation)
- [x] Design session validation middleware
- [x] Design brute-force protection mechanism

### Phase 2: User Management Business Logic
- [x] Design user registration flow (admin creates user with default password)
- [x] Design user deactivation flow (set active=false, invalidate sessions)
- [x] Design role change flow (update role, invalidate sessions)
- [x] Design user listing with filters (active/deactivated, role)
- [x] Design user profile retrieval

### Phase 3: RBAC and Guards
- [x] Design role-based access control guard (RolesGuard)
- [x] Design authentication guard (AuthGuard — session validation)
- [x] Design route protection matrix (which roles access which endpoints)

### Phase 4: Category Management Business Logic
- [x] Design category CRUD operations
- [x] Design category deactivation (soft delete)
- [x] Design category validation (unique name, in-use check)

### Phase 5: System Settings (Q5 = B: Environment Variables Only)
- [x] Design system settings storage and retrieval — env vars only, no DB table
- [x] Design settings update flow — requires app restart, no runtime API
