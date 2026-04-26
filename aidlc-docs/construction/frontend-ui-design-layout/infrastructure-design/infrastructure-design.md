# Infrastructure Design — Unit 4: Frontend — UI Design and Layout

## Overview

Unit 4 adds the React frontend as a separate project alongside the existing backend. The frontend runs on Vite dev server (port 3000) with a proxy to the backend (port 4000). No AWS infrastructure changes. Production hosting is deferred entirely.

---

## 1. Project Structure

### Separate Projects (Q1: A)

```
ideation-portal/                    # Workspace root
  backend/                          # NestJS application (Units 0–3)
    package.json
    node_modules/
    src/
    prisma/
    docker-compose.yml
    .env
    .env.example
    uploads/
  frontend/                         # React application (Unit 4 — NEW)
    package.json
    package-lock.json
    node_modules/
    public/
      favicon.ico
      logo.svg
    src/
      main.tsx
      App.tsx
      index.css
      types/
      mocks/
      context/
      hooks/
      features/
      shared/
    index.html
    vite.config.ts
    tailwind.config.js
    postcss.config.js
    tsconfig.json
    tsconfig.node.json
    .env
    .env.example
  aidlc-docs/                       # Documentation (unchanged)
  .gitignore                        # Updated for frontend
```

### Independence
- `frontend/` and `backend/` are fully independent projects
- Each has its own `package.json`, `node_modules/`, and build scripts
- No shared dependencies or workspace configuration
- Can be installed, built, and run independently

---

## 2. Vite Dev Server Configuration

### vite.config.ts

```typescript
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  server: {
    port: 3000,
    proxy: {
      '/api': {
        target: 'http://localhost:4000',
        changeOrigin: true,
      },
      '/socket.io': {
        target: 'http://localhost:4000',
        ws: true,
      },
    },
  },
  build: {
    sourcemap: false,       // No source maps in production (SECURITY-09)
    outDir: 'dist',
  },
});
```

### Dev Server Details

| Setting | Value | Notes |
|---|---|---|
| Port | 3000 | Frontend dev server |
| API proxy | `/api` → `localhost:4000` | Proxies API calls to backend (Unit 5) |
| WebSocket proxy | `/socket.io` → `localhost:4000` | Proxies WebSocket for dashboard (Unit 5) |
| HMR | Enabled (Vite default) | Fast hot module replacement |
| Source maps | Disabled in build | Enabled in dev (Vite default) |
| Output | `dist/` | Production build output |

### Path Alias

`@/` maps to `src/` for clean imports:
```typescript
import { LoginPage } from '@/features/auth/pages/LoginPage';
import { useAuth } from '@/hooks/useAuth';
import { mockUsers } from '@/mocks';
```

---

## 3. Environment Configuration

### frontend/.env.example

```env
# ── API Configuration (used in Unit 5) ──
VITE_API_BASE_URL=http://localhost:4000/api
VITE_WS_URL=ws://localhost:4000
```

### Environment Variable Notes
- `VITE_` prefix required for Vite to expose variables to client code
- These variables are defined but NOT used in Unit 4 (mock data only)
- Unit 5 will use them for API client and WebSocket configuration
- No secrets in frontend .env — all values are public (URLs only)

---

## 4. .gitignore Updates

### Root .gitignore Additions

```gitignore
# Frontend
frontend/node_modules/
frontend/dist/
```

### frontend/.gitignore (created by Vite scaffolding)

```gitignore
node_modules
dist
dist-ssr
*.local
.env
```

---

## 5. Package Scripts

### frontend/package.json Scripts

```json
{
  "scripts": {
    "dev": "vite",
    "build": "tsc && vite build",
    "preview": "vite preview",
    "lint": "eslint . --ext ts,tsx --report-unused-disable-directives --max-warnings 0",
    "format": "prettier --write \"src/**/*.{ts,tsx,css}\""
  }
}
```

| Script | Purpose |
|---|---|
| `dev` | Start Vite dev server with HMR on port 3000 |
| `build` | TypeScript check + production build to `dist/` |
| `preview` | Preview production build locally |
| `lint` | ESLint check on all TypeScript files |
| `format` | Prettier formatting |

---

## 6. Local Development Startup Sequence (Updated)

### Full Stack (Backend + Frontend)

```
Terminal 1 — Backend:
  1. cd backend
  2. docker compose up -d              → Start PostgreSQL
  3. npm install                       → Install backend dependencies
  4. npx prisma generate               → Regenerate Prisma Client
  5. npx prisma migrate dev            → Run all migrations
  6. npm run db:seed                   → Seed admin account
  7. npm run start:dev                 → Start NestJS on port 4000

Terminal 2 — Frontend:
  1. cd frontend
  2. npm install                       → Install frontend dependencies
  3. npm run dev                       → Start Vite on port 3000
```

### Frontend Only (Unit 4 — Mock Data)

```
  1. cd frontend
  2. npm install                       → Install frontend dependencies
  3. npm run dev                       → Start Vite on port 3000
                                         → No backend needed (mock data)
```

Unit 4 can run entirely standalone — no backend, no database, no Docker required. All data comes from mock files.

---

## 7. Deferred Infrastructure Decisions

| Component | Status | Notes |
|---|---|---|
| S3 static hosting | Deferred entirely (Q2: B) | Vite dev server for now |
| CloudFront CDN | Deferred | Will be planned when production deployment is needed |
| Route 53 DNS | Deferred | No custom domain yet |
| ACM certificate | Deferred | No HTTPS for frontend yet (backend proxy handles in dev) |
| CI/CD pipeline | Deferred | No build/deploy automation yet |
| Docker containerization (frontend) | Deferred | No Dockerfile for frontend yet |

---

## 8. Docker Compose (No Changes)

Unit 4 does not modify Docker Compose. The existing PostgreSQL service from Unit 0 is sufficient. The frontend runs on the host via Vite dev server, not in a container.

---

## 9. Security Compliance (Infrastructure)

| SECURITY Rule | Status | Notes |
|---|---|---|
| SECURITY-01 | N/A | No data stores in frontend |
| SECURITY-02 | N/A | No network intermediaries |
| SECURITY-06 | N/A | No IAM policies |
| SECURITY-07 | N/A | No network configuration |
| SECURITY-09 | Compliant | No source maps in production build; .env gitignored; no credentials in source |
| SECURITY-10 | Compliant | All deps pinned; package-lock.json committed; no unused deps |
| SECURITY-12 | N/A | No credentials in frontend (URLs only in .env) |
| SECURITY-14 | N/A | No monitoring infrastructure |

No blocking security findings.

---

## 10. Cost Impact

Unit 4 adds no infrastructure costs. All development is local.

| Resource | Cost |
|---|---|
| Units 0–3 infrastructure | ~$48/month (or ~$0.40 with free tier) |
| Unit 4 additions | $0 (local Vite dev server only) |
| **Total** | **~$48/month** (unchanged) |
