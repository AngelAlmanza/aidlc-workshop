# Ideation Portal — Backend

NestJS backend API for the Ideation Portal.

## Tech Stack

- **Runtime**: Node.js 20 LTS
- **Framework**: NestJS 10
- **Language**: TypeScript 5 (strict mode)
- **Database**: PostgreSQL 16 (Docker for local dev)
- **ORM**: Prisma 6
- **Logging**: nestjs-pino (JSON lines)

## Prerequisites

- Node.js 20+
- Docker and Docker Compose
- npm

## Setup

```bash
# 1. Install dependencies
npm install

# 2. Copy environment file
cp .env.example .env

# 3. Start PostgreSQL
docker compose up -d

# 4. Generate Prisma Client
npx prisma generate

# 5. Run migrations
npx prisma migrate dev

# 6. Seed admin account
npm run db:seed

# 7. Start development server
npm run start:dev
```

## Scripts

| Script | Description |
|---|---|
| `npm run start:dev` | Start with hot reload |
| `npm run build` | Compile TypeScript |
| `npm run start:prod` | Start production build |
| `npm run lint` | Run ESLint |
| `npm run format` | Run Prettier |
| `npm test` | Run unit tests |
| `npm run test:cov` | Run tests with coverage |
| `npm run db:migrate` | Run Prisma migrations (dev) |
| `npm run db:migrate:prod` | Run Prisma migrations (prod) |
| `npm run db:seed` | Seed database |
| `npm run db:studio` | Open Prisma Studio |

## Project Structure

```
backend/
  src/
    app.module.ts           # Root module
    main.ts                 # Bootstrap
    config/
      env.validation.ts     # Environment validation (Joi)
    common/
      common.module.ts      # Cross-cutting concerns
      filters/              # GlobalExceptionFilter
      interceptors/         # Logging, Transform
      middleware/            # CorrelationId, Security (Helmet)
      pipes/                # Validation
      interfaces/           # ApiResponse, PaginatedResponse, ApiErrorResponse
    prisma/
      prisma.module.ts      # Global Prisma module
      prisma.service.ts     # Connection lifecycle + retry
    health/
      health.module.ts      # Health check module
      health.controller.ts  # GET /health
      health.service.ts     # Aggregates indicators
      interfaces/           # HealthIndicator contract
      indicators/           # DatabaseHealthIndicator
  prisma/
    schema.prisma           # Database schema
    seed.ts                 # Admin seed script
  docker-compose.yml        # PostgreSQL container
  .env.example              # Environment template
```

## API

- Base URL: `http://localhost:3000/api`
- Health check: `GET /health` (no auth required)

## Seed Admin

- Email: `admin@carconnect.com.ec`
- Password: `ChangeMe123!` (forced change on first login)
