# Application Design — Ideation Portal (Consolidated)

## Architecture Overview

The Ideation Portal is a full-stack web application with a React (TypeScript) frontend, NestJS backend, and PostgreSQL database. The system supports three user roles (Employee, Panel Member, Admin) and manages innovation campaigns with automated lifecycle transitions.

```
+------------------------------------------------------------------+
|                        React Frontend (TS)                       |
|  Feature-based: Auth | Ideas | Campaigns | Evaluation |          |
|  Dashboard | Analytics | Recognition | Admin | Comments          |
+------------------------------------------------------------------+
        |  REST (HTTP)              |  WebSocket (Socket.IO)
        v                          v
+------------------------------------------------------------------+
|                       NestJS Backend (TS)                        |
|  Module-per-feature architecture                                 |
|  13 modules across 5 layers                                      |
+------------------------------------------------------------------+
        |  Prisma ORM       |  AWS SDK v3       |  AWS SDK v3
        v                   v                   v
+----------------+  +----------------+  +----------------+
| PostgreSQL     |  | AWS S3         |  | AWS SES        |
| (Docker/RDS)   |  | (Attachments)  |  | (Emails)       |
+----------------+  +----------------+  +----------------+
```

---

## Key Design Decisions

| Decision | Choice | Rationale |
|---|---|---|
| Backend organization | Module-per-feature | Each NestJS module encapsulates a complete feature (controller, service, repository) |
| Common interfaces | ApiResponse\<T\>, PaginatedResponse\<T\>, ApiErrorResponse | Consistent response shapes across all endpoints; shared between backend and frontend |
| HTTP methods | PUT for full resource updates, PATCH for single-property changes | PUT /categories/:id for full update; PATCH /users/:id/deactivate, PATCH /users/:id/role for property toggles |
| Frontend structure | Feature-based folders | Each feature has its own folder with pages, components, and hooks |
| Frontend data fetching | TanStack Query | Declarative query/mutation hooks with caching, refetching, and error handling built-in |
| Campaign automation | @nestjs/schedule cron | Internal cron job checks transition dates every minute; simpler than external scheduler for small user base |
| Real-time updates | WebSockets (Socket.IO) | Server pushes dashboard/leaderboard updates to connected clients via campaign-based rooms |
| PDF certificates | Client-side jsPDF | Browser generates PDF from structured data; no server-side rendering overhead |
| Cross-module communication | DI + EventEmitter | Direct injection for synchronous calls; EventEmitter for async side effects (campaign closure → recognition → notifications) |
| Circular dependency | forwardRef or SessionModule | UsersModule ↔ AuthModule resolved via NestJS forwardRef or extracting session management |

---

## Backend Modules (13 total, 5 layers)

### Layer 1 — Foundation
| Module | Purpose |
|---|---|
| CommonModule | Global error handler, structured logging, validation pipes, HTTP security headers, rate limiting, RBAC guards, WebSocket auth |
| FileStorageModule | S3 upload/download, presigned URLs, file validation |
| NotificationsModule | AWS SES email sending, template management, delivery logging |

### Layer 2 — Core Domain
| Module | Purpose |
|---|---|
| AuthModule | Login, logout, session management, password operations, brute-force protection |
| UsersModule | User registration, deactivation, role changes, profile |
| CategoriesModule | Category CRUD, soft delete |

### Layer 3 — Business
| Module | Purpose |
|---|---|
| CampaignsModule | Campaign CRUD, automated phase transitions (cron), status validation |
| IdeasModule | Idea submission, drafts, attachments, campaign validation |

### Layer 4 — Evaluation
| Module | Purpose |
|---|---|
| EvaluationsModule | Score submission, aggregation, one-per-evaluator enforcement, score hiding |
| CommentsModule | Comment creation, listing, admin moderation |

### Layer 5 — Aggregation
| Module | Purpose |
|---|---|
| DashboardModule | Aggregated scores, leaderboard, WebSocket gateway, visibility rules |
| AnalyticsModule | Campaign analytics, comparative charts data, CSV export |
| RecognitionModule | Top-3 identification, badges, recognition wall, certificate data |

---

## Frontend Features (10 total)

| Feature | Pages | Key Components |
|---|---|---|
| Auth | LoginPage, ChangePasswordPage | LoginForm, ChangePasswordForm, AuthGuard |
| Ideas | SubmitIdeaPage, MyIdeasPage, IdeaDetailPage | IdeaForm, DraftList, AttachmentUploader |
| Campaigns | CampaignListPage, CampaignDetailPage, CreateCampaignPage | CampaignCard, CampaignForm, CampaignTimeline |
| Evaluation | EvaluationPoolPage, EvaluateIdeaPage | ScoringForm, ScoreBadge, EvaluationSummary |
| Dashboard | DashboardPage, LeaderboardPage | ScoreTable, LeaderboardRow, DimensionFilter |
| Analytics | AnalyticsPage | BarChart, RadarChart, ExportButton |
| Recognition | RecognitionWallPage | RecognitionCard, BadgeIcon, CertificateGenerator |
| Admin | UserManagementPage, CategoryManagementPage, SettingsPage | UserTable, UserForm, CategoryTable |
| Comments | (embedded in IdeaDetailPage) | CommentList, CommentForm, CommentItem |
| Shared | — | Navbar, Sidebar, RoleBasedRoute, ErrorBoundary, Toast |

---

## Communication Patterns

### Synchronous (REST)
All CRUD operations use standard REST endpoints with JSON payloads. Authentication via session cookies.

### Real-Time (WebSocket)
Dashboard and leaderboard updates pushed via Socket.IO. Clients join campaign-specific rooms. Server broadcasts on evaluation submission.

### Event-Driven (Internal)
NestJS EventEmitter for async side effects:
- `evaluation.submitted` → Dashboard WebSocket broadcast
- `campaign.closed` → Recognition identification + Email notifications
- `user.deactivated` / `user.roleChanged` → Session invalidation

---

## Cross-Cutting Concerns

| Concern | Implementation |
|---|---|
| Authentication | Session-based with secure cookies (HttpOnly, Secure, SameSite) |
| Authorization | RBAC guards on controllers; object-level checks in services |
| Input Validation | class-validator + class-transformer via NestJS ValidationPipe |
| Error Handling | Global exception filter; generic error responses in production |
| Logging | Structured JSON logging with correlation IDs; centralized via CloudWatch |
| Rate Limiting | @nestjs/throttler on public endpoints |
| HTTP Security Headers | Helmet middleware (CSP, HSTS, X-Content-Type-Options, X-Frame-Options, Referrer-Policy) |
| CORS | Restricted to allowed frontend origin(s) |

---

## Detailed Artifacts

- Components: `components.md`
- Method Signatures: `component-methods.md`
- Service Orchestration: `services.md`
- Dependencies: `component-dependency.md`
