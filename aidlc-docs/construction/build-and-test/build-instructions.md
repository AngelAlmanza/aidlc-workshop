# Build Instructions — Unit 0: Database Foundation

## Prerequisites

| Requirement | Version |
|---|---|
| Node.js | 20 LTS |
| npm | 10+ |
| Docker | 24+ |
| Docker Compose | v2+ |

## Build Steps

### 1. Install Dependencies

```bash
cd backend
npm install
```

Expected output: no errors, `node_modules/` created, `package-lock.json` updated.

### 2. Configure Environment

```bash
cp .env.example .env
```

Edit `.env` if needed. Defaults work for local development.

### 3. Start PostgreSQL

```bash
docker compose up -d
```

Verify container is healthy:

```bash
docker compose ps
```

Expected: `ideation-portal-db` status `healthy`.

### 4. Generate Prisma Client

```bash
npx prisma generate
```

Expected: `@prisma/client` generated in `node_modules/.prisma/client/`.

### 5. Run Database Migrations

```bash
npx prisma migrate dev --name init
```

Expected: migration created in `prisma/migrations/`, schema applied to PostgreSQL.

### 6. Seed Database

```bash
npm run db:seed
```

Expected: `Admin user created: admin@carconnect.com.ec` (or `skipping seed` if already exists).

### 7. Build Application

```bash
npm run build
```

Expected: compiled output in `dist/`, no TypeScript errors.

### 8. Start Development Server

```bash
npm run start:dev
```

Expected: NestJS starts on port 3000, logs `Database connected successfully.`

### 9. Verify Health Endpoint

```bash
curl http://localhost:3000/health
```

Expected response:

```json
{
  "status": "ok",
  "checks": {
    "database": { "status": "up", "duration": 5 }
  },
  "timestamp": "2026-04-23T..."
}
```

## Troubleshooting

### Docker container not starting
- Check port 5432 is not in use: `netstat -an | findstr 5432`
- Check Docker is running: `docker info`

### Prisma migrate fails
- Ensure PostgreSQL container is healthy: `docker compose ps`
- Check `DATABASE_URL` in `.env` matches Docker Compose credentials

### Build fails with TypeScript errors
- Ensure `npx prisma generate` was run first (generates Prisma types)
- Run `npm install` to ensure all dependencies are present
