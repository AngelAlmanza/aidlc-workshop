# Build Instructions — Unit 3: Evaluation, Dashboard, Analytics, Recognition

## Prerequisites
- Node.js 20 LTS
- Docker (PostgreSQL container running)
- Unit 0, 1, 2 code already built and migrations applied
- `.env` file configured with Unit 3 variables

## Build Steps

### 1. Install Dependencies
```bash
cd backend
npm install
```
New packages: @nestjs/websockets, @nestjs/platform-socket.io, socket.io, @nestjs/event-emitter, eventemitter2

### 2. Update Environment Variables
Add to `.env` (or copy from `.env.example`):
```env
EMAIL_PROVIDER=console
ORGANIZATION_NAME=Organization
WS_CORS_ORIGIN=http://localhost:3001
```

### 3. Run Prisma Migration
```bash
npx prisma migrate dev
```
Applies: `add-evaluation-comment` (adds nullable `comment` field to Evaluation table)

### 4. Regenerate Prisma Client
```bash
npx prisma generate
```

### 5. Build Application
```bash
npm run build
```

### 6. Start Application
```bash
npm run start:dev
```

### 7. Verify Build Success
- NestJS starts without errors
- Swagger UI at `http://localhost:3000/api` shows new tags: Evaluations, Comments, Dashboard, Analytics, Recognition
- WebSocket namespace `/dashboard` is registered (visible in startup logs)
- EventEmitter module initialized (visible in startup logs)
- Console shows: `Nest application successfully started`

## Troubleshooting

### WebSocket Connection Refused
- Verify `WS_CORS_ORIGIN` matches your frontend URL
- Socket.IO runs on the same port as REST API (default 3000)

### EventEmitter Not Firing
- Verify `EventEmitterModule.forRoot()` is in AppModule imports
- Check that event handler classes are registered as providers in their modules

### Prisma Migration Fails
- Ensure PostgreSQL container is running: `docker compose up -d`
- Verify `DATABASE_URL` in `.env` is correct
- Run `npx prisma migrate reset` to reset and re-apply all migrations (destroys data)
