# Units of Work — Ideation Portal

## Decomposition Approach
By functional domain with a foundational database unit. 5 units total.

## Code Organization Strategy
Flat monorepo structure:
```
ideation-portal/
  backend/           # NestJS application
    src/
      auth/          # AuthModule
      users/         # UsersModule
      campaigns/     # CampaignsModule
      categories/    # CategoriesModule
      ideas/         # IdeasModule
      evaluations/   # EvaluationsModule
      comments/      # CommentsModule
      dashboard/     # DashboardModule
      analytics/     # AnalyticsModule
      recognition/   # RecognitionModule
      notifications/ # NotificationsModule
      file-storage/  # FileStorageModule
      common/        # CommonModule (guards, filters, pipes, interceptors, logging)
    prisma/
      schema.prisma
      migrations/
    docker-compose.yml  # PostgreSQL container
  frontend/          # React application
    src/
      features/
        auth/
        ideas/
        campaigns/
        evaluation/
        dashboard/
        analytics/
        recognition/
        admin/
        comments/
      shared/        # Common components, hooks, types, API client
```

---

## Unit 0: Database Foundation

**Purpose**: Design and implement the initial Prisma schema and database infrastructure

**Scope**:
- Complete Prisma schema covering all entities (users, campaigns, categories, ideas, evaluations, comments, recognitions, files, sessions)
- Initial migration
- Docker Compose configuration for local PostgreSQL
- Seed script for pre-seeded admin account
- Common backend project scaffolding (NestJS app, CommonModule with guards, filters, pipes, logging)

**Modules**: CommonModule (partial — project scaffolding)

**Deliverables**:
- `backend/prisma/schema.prisma` — full initial schema
- `backend/prisma/migrations/` — initial migration
- `backend/docker-compose.yml` — PostgreSQL container
- `backend/prisma/seed.ts` — admin seed script
- NestJS project skeleton with CommonModule

**Note**: After this unit, the schema may evolve alongside subsequent backend units as needed.

---

## Unit 1: Auth, Users, and Admin

**Purpose**: Implement authentication, user management, and admin features

**Scope**:
- AuthModule: login, logout, session management, password change, brute-force protection, session invalidation
- UsersModule: register users, deactivate, change roles, profile
- Role-based access control guards (RBAC)
- HTTP security headers (Helmet)
- Rate limiting
- Input validation pipes

**Modules**: AuthModule, UsersModule, CommonModule (complete)

**Dependencies**: Unit 0 (database schema, project scaffolding)

---

## Unit 2: Campaigns, Ideas, and Categories

**Purpose**: Implement campaign lifecycle, idea submission, and category management

**Scope**:
- CampaignsModule: campaign CRUD, automated phase transitions via @nestjs/schedule cron
- IdeasModule: idea submission, drafts, file attachments
- CategoriesModule: category CRUD, soft delete
- FileStorageModule: S3 upload/download, presigned URLs, file validation

**Modules**: CampaignsModule, IdeasModule, CategoriesModule, FileStorageModule

**Dependencies**: Unit 0 (database), Unit 1 (auth guards, user context)

---

## Unit 3: Evaluation, Dashboard, Analytics, and Recognition

**Purpose**: Implement scoring, real-time dashboards, analytics, and recognition system

**Scope**:
- EvaluationsModule: score submission, aggregation, one-per-evaluator enforcement, score hiding
- CommentsModule: comment CRUD, admin moderation
- DashboardModule: aggregated scores, leaderboard, WebSocket gateway for real-time updates
- AnalyticsModule: campaign analytics, comparative data, CSV export
- RecognitionModule: top-3 identification, badges, recognition wall, certificate data endpoint
- NotificationsModule: AWS SES email sending for recognition

**Modules**: EvaluationsModule, CommentsModule, DashboardModule, AnalyticsModule, RecognitionModule, NotificationsModule

**Dependencies**: Unit 0 (database), Unit 1 (auth guards), Unit 2 (campaigns, ideas)

---

## Unit 4: Frontend — UI Design and Layout

**Purpose**: Implement the complete frontend UI structure, pages, components, routing, and styling

**Scope**:
- React project scaffolding with TypeScript
- All pages and components for every feature (Auth, Ideas, Campaigns, Evaluation, Dashboard, Analytics, Recognition, Admin, Comments, Shared)
- Role-based routing and navigation (Navbar, Sidebar, RoleBasedRoute)
- Responsive layout (desktop, tablet, mobile)
- Static/mock data for all views to validate design
- Shared UI components (LoadingSpinner, ErrorBoundary, ConfirmDialog, Pagination, Toast)
- Styling and theming

**Modules**: All 10 React features — structure and presentation only

**Dependencies**: None (can reference API contracts from Units 1–3 for type definitions, but no live API calls)

**Deliverables**: Fully navigable frontend with all pages, components, and layouts rendered using mock/static data

---

## Unit 5: Frontend — Functionality and Integration

**Purpose**: Wire up all frontend features with backend APIs, real-time updates, and client-side logic

**Scope**:
- TanStack Query integration — all query and mutation hooks connected to backend endpoints
- Axios API client with interceptors (auth headers, error transformation)
- useAuth hook with login, logout, password change flows
- WebSocket client (useWebSocket) for real-time dashboard and leaderboard updates
- Client-side PDF certificate generation (jsPDF — CertificateGenerator component)
- Form validation and submission logic
- Error handling and loading states wired to real API responses
- Role-based data visibility enforcement (e.g., employees see scores only after campaign closes)

**Modules**: All 10 React features — behavior and integration

**Dependencies**: Unit 4 (UI design), Unit 1 (auth API), Unit 2 (campaigns/ideas API), Unit 3 (evaluation/dashboard/analytics/recognition API)

---

## Unit Summary

| Unit | Name | Modules | Stories |
|---|---|---|---|
| Unit 0 | Database Foundation | CommonModule (partial) | — (foundational) |
| Unit 1 | Auth, Users, Admin | AuthModule, UsersModule, CommonModule | US-01 to US-07, US-27, US-28 |
| Unit 2 | Campaigns, Ideas, Categories | CampaignsModule, IdeasModule, CategoriesModule, FileStorageModule | US-08 to US-13 |
| Unit 3 | Evaluation, Dashboard, Analytics, Recognition | EvaluationsModule, CommentsModule, DashboardModule, AnalyticsModule, RecognitionModule, NotificationsModule | US-14 to US-26 |
| Unit 4 | Frontend — UI Design and Layout | All React features (structure + presentation) | All stories (UI layer) |
| Unit 5 | Frontend — Functionality and Integration | All React features (behavior + integration) | All stories (functionality layer) |
