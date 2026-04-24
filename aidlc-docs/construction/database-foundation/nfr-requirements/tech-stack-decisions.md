# Tech Stack Decisions — Unit 0: Database Foundation

## Runtime and Framework

| Technology | Version | Rationale |
|---|---|---|
| Node.js | 20 LTS | Current LTS, long-term support until April 2026 |
| NestJS | ^10.x | Latest stable, TypeScript-first, modular architecture |
| TypeScript | ^5.4 | Strict mode, latest type features |

## Database

| Technology | Version | Rationale |
|---|---|---|
| PostgreSQL | 16-alpine | Latest stable, Docker alpine for smaller image |
| Prisma ORM | ^6.x | Type-safe queries, auto-generated types, migration system |
| Prisma Client | ^6.x | Generated from schema, connection pooling built-in |

## Security and Middleware

| Technology | Version | Rationale |
|---|---|---|
| helmet | ^8.x | HTTP security headers (SECURITY-04) |
| @nestjs/throttler | ^6.x | Rate limiting (SECURITY-11), 100/min general, 10/min auth |
| class-validator | ^0.14 | DTO validation decorators (SECURITY-05) |
| class-transformer | ^0.5 | DTO transformation, whitelist enforcement |
| bcrypt | ^5.x | Password hashing, adaptive algorithm (SECURITY-12) |

## Logging

| Technology | Version | Rationale |
|---|---|---|
| nestjs-pino | ^4.x | Structured JSON logging, high performance |
| pino | ^9.x | JSON lines output, CloudWatch-compatible (SECURITY-03) |
| pino-pretty | ^11.x | Dev-only: human-readable log formatting |

## Development Tooling

| Technology | Version | Rationale |
|---|---|---|
| Docker / Docker Compose | Latest stable | Local PostgreSQL container |
| ESLint | ^9.x | Code quality, NestJS recommended rules |
| Prettier | ^3.x | Code formatting consistency |
| ts-node | ^10.x | TypeScript execution for seed scripts |

## Docker Image Pinning

| Image | Tag | Usage |
|---|---|---|
| postgres | 16-alpine | Docker Compose local database |
| node | 20-alpine | Future Dockerfile base (Code Generation stage) |

**Rule**: No `latest` tags. All images use specific version tags per SECURITY-10.

---

## Environment Configuration

### Required Environment Variables

| Variable | Type | Default | Description |
|---|---|---|---|
| DATABASE_URL | string | — | Prisma connection string |
| POSTGRES_USER | string | — | Docker Compose DB user |
| POSTGRES_PASSWORD | string | — | Docker Compose DB password |
| POSTGRES_DB | string | — | Docker Compose DB name |
| PORT | number | 3000 | NestJS server port |
| NODE_ENV | string | development | Environment (development/staging/production) |
| SESSION_EXPIRY_HOURS | number | 8 | Session TTL in hours |
| CORS_ORIGIN | string | http://localhost:5173 | Allowed CORS origin |
| RATE_LIMIT_GENERAL | number | 100 | Requests per minute for general endpoints |
| RATE_LIMIT_AUTH | number | 10 | Requests per minute for auth endpoints |
| ADMIN_SEED_EMAIL | string | admin@carconnect.com.ec | Seed admin email |
| ADMIN_SEED_PASSWORD | string | ChangeMe123! | Seed admin default password |

### package.json Scripts

| Script | Command | Description |
|---|---|---|
| `start:dev` | `nest start --watch` | Development server with hot reload |
| `start:prod` | `node dist/main` | Production server |
| `build` | `nest build` | Compile TypeScript |
| `lint` | `eslint "{src,test}/**/*.ts"` | Run ESLint |
| `format` | `prettier --write "src/**/*.ts"` | Format code |
| `db:migrate` | `prisma migrate dev` | Run Prisma migrations (dev) |
| `db:migrate:prod` | `prisma migrate deploy` | Run Prisma migrations (prod) |
| `db:seed` | `prisma db seed` | Seed database (admin account) |
| `db:studio` | `prisma studio` | Open Prisma Studio GUI |
| `db:generate` | `prisma generate` | Regenerate Prisma Client |

### Prisma Seed Configuration
In `package.json`:
```json
{
  "prisma": {
    "seed": "ts-node prisma/seed.ts"
  }
}
```
