# Infrastructure Design Plan — Unit 4: Frontend — UI Design and Layout

## Unit Scope
- React + TypeScript + Vite frontend application
- Tailwind CSS, React Hook Form + Zod, Chart.js, React Quill, DOMPurify
- Mock data only (no API calls, no backend dependency at runtime)
- Development environment: Vite dev server on localhost:3000

## Context
Units 0–3 established the backend infrastructure (Docker Compose PostgreSQL, NestJS dev server on port 4000, local file storage). Unit 4 adds the frontend project alongside the existing backend. No AWS infrastructure changes.

## Execution Plan

- [x] Step 1: Define frontend project location and monorepo structure
- [x] Step 2: Define Vite dev server configuration (port, proxy, environment)
- [x] Step 3: Define frontend .env configuration and environment variables
- [x] Step 4: Update local development startup sequence (frontend + backend)
- [x] Step 5: Define deferred production infrastructure (S3 static hosting, CloudFront CDN)
- [x] Step 6: Generate infrastructure design artifacts (infrastructure-design.md, deployment-architecture.md)

---

## Clarifying Questions

Please answer the following questions to help clarify the infrastructure design for Unit 4.

## Question 1
Should the frontend and backend share a single package.json (monorepo with workspaces), or remain as separate projects with independent package.json files?

A) Separate projects — `frontend/` and `backend/` each have their own package.json (simpler, independent installs and builds)
B) npm workspaces monorepo — root package.json with workspaces for frontend/ and backend/ (shared scripts, single npm install)
C) Other (please describe after [Answer]: tag below)

[Answer]: A

## Question 2
For production deployment (deferred), should we document the target frontend hosting strategy now?

A) Document target architecture (S3 + CloudFront for static SPA hosting) but don't create CDK/IaC yet
B) Defer all production hosting planning entirely — just note "Vite dev server for now"
C) Other (please describe after [Answer]: tag below)

[Answer]: B

