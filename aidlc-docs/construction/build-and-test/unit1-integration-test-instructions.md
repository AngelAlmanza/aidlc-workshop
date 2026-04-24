# Integration Test Instructions — Unit 1: Auth, Users, Admin

## Purpose
Test end-to-end flows across AuthModule, UsersModule, and CategoriesModule with a real database.

## Setup

### 1. Start PostgreSQL
```bash
cd backend
docker compose up -d
```

### 2. Run Migrations and Seed
```bash
npx prisma migrate dev
npm run db:seed
```

### 3. Start Application
```bash
npm run start:dev
```

### 4. Open Swagger UI
Navigate to `http://localhost:3000/api/docs`

---

## Test Scenarios

### Scenario 1: Admin Login and First Password Change
1. `POST /api/auth/login` with `{ email: "admin@carconnect.com.ec", password: "ChangeMe123!" }`
2. Verify response contains `token`, `requiresPasswordChange: true`
3. Try `GET /api/users` with the token — expect 403 (password change required)
4. `POST /api/auth/change-password` with `{ newPassword: "NewAdmin123!" }` — expect 200
5. `GET /api/users` with the same token — expect 200 (password changed, access granted)

### Scenario 2: User Registration and Login
1. Login as admin (use changed password)
2. `POST /api/users` with `{ name: "John Doe", email: "john@example.com", role: "EMPLOYEE" }`
3. Verify response contains user with `requiresPasswordChange: true`
4. `POST /api/auth/login` with `{ email: "john@example.com", password: "ChangeMe123!" }`
5. Verify `requiresPasswordChange: true` in response
6. `POST /api/auth/change-password` with `{ newPassword: "JohnSecure1!" }`
7. Verify user can now access endpoints

### Scenario 3: Brute-Force Lockout
1. Attempt login with `{ email: "admin@carconnect.com.ec", password: "wrong" }` — 5 times
2. Verify each attempt returns 401
3. 6th attempt — verify still 401 (account locked)
4. Login with correct password — verify still 401 (permanently locked)
5. As another admin, `PATCH /api/users/:id/activate` to unlock
6. Login with correct password — verify success

### Scenario 4: User Deactivation and Session Invalidation
1. Login as admin, create a new user
2. Login as the new user, get a token
3. Verify the new user can access `GET /api/users/me`
4. As admin, `PATCH /api/users/:id/deactivate`
5. As the deactivated user, try `GET /api/users/me` — expect 401 (session invalidated)

### Scenario 5: Role Change and Session Invalidation
1. Login as admin, create a user with role EMPLOYEE
2. Login as the employee, get a token
3. As admin, `PATCH /api/users/:id/role` with `{ role: "PANEL_MEMBER" }`
4. As the employee (old token), try any request — expect 401 (session invalidated)
5. Login again as the user — verify new role in response

### Scenario 6: Category CRUD
1. Login as admin
2. `POST /api/categories` with `{ name: "Innovation", description: "Innovative ideas" }`
3. `POST /api/categories` with `{ name: "innovation" }` — expect 409 (case-insensitive duplicate)
4. `GET /api/categories` — verify "Innovation" appears
5. `PUT /api/categories/:id` with `{ name: "Tech Innovation", description: "Updated" }`
6. `PATCH /api/categories/:id/deactivate`
7. Login as employee — `GET /api/categories` — verify deactivated category not shown

### Scenario 7: RBAC Enforcement
1. Login as employee
2. Try `POST /api/users` — expect 403 (admin only)
3. Try `POST /api/categories` — expect 403 (admin only)
4. Try `GET /api/categories` — expect 200 (any authenticated)
5. Try `GET /api/users/me` — expect 200 (any authenticated)
6. Try `GET /api/users` — expect 403 (admin only)

### Scenario 8: Password Change with Logout Other Sessions
1. Login as a user from two different clients (get two tokens)
2. With token 1, `POST /api/auth/change-password` with `{ currentPassword: "...", newPassword: "...", logoutOtherSessions: true }`
3. Verify token 1 still works
4. Verify token 2 returns 401 (invalidated)

### Scenario 9: Session Expiry
1. Login and get a token
2. Manually update the session's `expiresAt` in the database to a past date
3. Try any authenticated request — expect 401

---

## Cleanup
```bash
# Reset database (destroys all data)
npx prisma migrate reset

# Or just stop services
docker compose down
```
