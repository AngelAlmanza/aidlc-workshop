# Build Instructions — Unit 1: Auth, Users, Admin

## Prerequisites
- Node.js 20 LTS
- Docker and Docker Compose
- PostgreSQL running via Docker Compose (Unit 0)
- Unit 0 build completed and migrations applied

## Build Steps

### 1. Install Dependencies
```bash
cd backend
npm install
```
This installs the new `@nestjs/schedule` and `@nestjs/swagger` packages added in Unit 1.

### 2. Generate Prisma Client
```bash
npx prisma generate
```

### 3. Run Unit 1 Migration
```bash
npx prisma migrate dev --name add-login-attempt-and-category-campaign
```
This creates the `LoginAttempt` table and adds the `campaignId` column to `Category`.

### 4. Seed Database (if not already done)
```bash
npm run db:seed
```
Idempotent — creates admin account if not exists.

### 5. Build TypeScript
```bash
npm run build
```

### 6. Verify Build Success
- Expected: `dist/` directory created with compiled JavaScript
- No TypeScript compilation errors
- All modules resolve correctly

### 7. Start Development Server
```bash
npm run start:dev
```

### 8. Verify Application Starts
- Health check: `GET http://localhost:3000/api/health` returns `{ status: "ok" }`
- Swagger UI: `http://localhost:3000/api/docs` loads correctly
- Login endpoint: `POST http://localhost:3000/api/auth/login` responds

## Environment Variables
Ensure `.env` file contains all Unit 1 variables:
```
BCRYPT_SALT_ROUNDS=10
MAX_LOGIN_ATTEMPTS=5
DEFAULT_USER_PASSWORD=ChangeMe123!
SESSION_CLEANUP_CRON=0 * * * *
```

## Troubleshooting

### Migration fails with "table already exists"
- Run `npx prisma migrate reset` to reset and reapply all migrations (destroys data)
- Then re-seed: `npm run db:seed`

### Module not found errors
- Run `npm install` to ensure all dependencies are installed
- Run `npx prisma generate` to regenerate Prisma Client

### Port already in use
- Kill existing process on port 3000 or change PORT in `.env`
