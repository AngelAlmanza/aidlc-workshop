# Deployment Architecture — Unit 4: Frontend — UI Design and Layout

## Overview

Unit 4 runs entirely on the local development machine. The frontend is a standalone Vite dev server that serves the React SPA with mock data. No backend dependency is required for Unit 4.

---

## Local Development Architecture

```
+--------------------------------------------------+
|                Developer Machine                  |
|                                                   |
|  +--------------------+   +--------------------+  |
|  |   Frontend (Vite)  |   |  Backend (NestJS)  |  |
|  |   localhost:3000    |   |  localhost:4000    |  |
|  |                     |   |                    |  |
|  |  React + TS + TW   |   |  REST API          |  |
|  |  Mock Data          |   |  WebSocket         |  |
|  |  No API calls       |   |  Prisma ORM        |  |
|  +--------------------+   +--------+-----------+  |
|                                     |              |
|                            +--------v-----------+  |
|                            |   PostgreSQL       |  |
|                            |   Docker Container |  |
|                            |   localhost:5432   |  |
|                            +--------------------+  |
|                                                   |
|  +--------------------+                           |
|  |   uploads/         |                           |
|  |   Local file store |                           |
|  +--------------------+                           |
+--------------------------------------------------+
```

### Text Alternative
```
Local Development:
  Frontend (Vite)      → localhost:3000 (standalone, mock data)
  Backend (NestJS)     → localhost:4000 (REST API + WebSocket)
  PostgreSQL (Docker)  → localhost:5432 (database)
  uploads/             → local file storage (backend only)

Unit 4 runs frontend independently — no backend or database required.
```

---

## Port Allocation

| Service | Port | Project |
|---|---|---|
| Vite dev server (frontend) | 3000 | frontend/ |
| NestJS (backend) | 4000 | backend/ |
| PostgreSQL (Docker) | 5432 | backend/docker-compose.yml |

---

## Proxy Configuration (Unit 5 Preparation)

Vite dev server proxies API and WebSocket requests to the backend. This is configured but not actively used in Unit 4 (mock data only).

```
Browser → localhost:3000/api/*       → proxy → localhost:4000/api/*
Browser → localhost:3000/socket.io/* → proxy → localhost:4000/socket.io/*
Browser → localhost:3000/*           → Vite serves React SPA
```

---

## Build Output

### Development
- Vite serves files from memory (no disk output)
- HMR updates modules in-place without full page reload

### Production Build
```bash
cd frontend
npm run build
```

Output: `frontend/dist/`
```
dist/
  index.html
  assets/
    index-[hash].js       # Main JS bundle
    index-[hash].css      # Main CSS bundle (Tailwind)
    vendor-[hash].js      # Vendor chunk (React, Chart.js, etc.)
```

- No source maps (SECURITY-09)
- Content-hashed filenames for cache busting
- Tree-shaken by Vite/Rollup

---

## Production Architecture (Deferred)

Production hosting is deferred entirely (Q2: B). When needed, the likely architecture is:

```
S3 Bucket (static files) → CloudFront CDN → Browser
                                ↓
                          API Gateway / ALB → ECS (NestJS backend)
```

This will be designed in a future unit or deployment phase.
