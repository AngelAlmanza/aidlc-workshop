# Component Dependencies — Ideation Portal

## Backend Module Dependency Matrix

| Module | Depends On | Depended By |
|---|---|---|
| CommonModule | — | All modules |
| AuthModule | UsersModule, CommonModule | All authenticated modules |
| UsersModule | AuthModule (session invalidation), CommonModule | CampaignsModule, IdeasModule, EvaluationsModule, CommentsModule, RecognitionModule |
| CampaignsModule | CommonModule | IdeasModule, EvaluationsModule, DashboardModule, AnalyticsModule, RecognitionModule |
| CategoriesModule | CommonModule | IdeasModule, CampaignsModule |
| IdeasModule | CampaignsModule, FileStorageModule, CommonModule | EvaluationsModule, CommentsModule, DashboardModule, RecognitionModule |
| EvaluationsModule | IdeasModule, CampaignsModule, CommonModule | DashboardModule, AnalyticsModule, RecognitionModule |
| CommentsModule | IdeasModule, CommonModule | — |
| DashboardModule | EvaluationsModule, CampaignsModule, IdeasModule, CommonModule | — |
| AnalyticsModule | EvaluationsModule, CampaignsModule, IdeasModule, CommonModule | — |
| RecognitionModule | EvaluationsModule, CampaignsModule, IdeasModule, NotificationsModule, CommonModule | — |
| NotificationsModule | CommonModule | RecognitionModule |
| FileStorageModule | CommonModule | IdeasModule |

## Circular Dependency Resolution
- **UsersModule ↔ AuthModule**: UsersModule needs AuthService for session invalidation; AuthModule needs UsersService for credential validation. Resolve via `forwardRef()` in NestJS or extract session management into a shared SessionModule.

## Data Flow Diagram

```
+------------------+     +-------------------+     +--------------------+
|                  |     |                   |     |                    |
|   React Frontend |<--->|  NestJS Backend   |<--->|   PostgreSQL (RDS) |
|                  |     |                   |     |                    |
+------------------+     +-------------------+     +--------------------+
        |                    |          |
        |                    |          +---------> +----------------+
        |                    |                      |   AWS S3       |
        |                    |                      | (Attachments)  |
        |                    |                      +----------------+
        |                    |
        |  WebSocket         +--------------------> +----------------+
        |  (Socket.IO)       |                      |   AWS SES      |
        +<-------------------+                      | (Emails)       |
                                                    +----------------+
```

## Frontend-to-Backend Communication

| Frontend Feature | Backend Module(s) | Protocol |
|---|---|---|
| Auth | AuthModule | REST (HTTP) |
| Ideas | IdeasModule, FileStorageModule | REST (HTTP), multipart upload |
| Campaigns | CampaignsModule, CategoriesModule | REST (HTTP) |
| Evaluation | EvaluationsModule | REST (HTTP) |
| Comments | CommentsModule | REST (HTTP) |
| Dashboard | DashboardModule | REST (HTTP) + WebSocket |
| Analytics | AnalyticsModule | REST (HTTP) |
| Recognition | RecognitionModule | REST (HTTP) |
| Admin | UsersModule, CategoriesModule, CampaignsModule | REST (HTTP) |

## Event-Driven Communication

| Event | Emitter | Listener(s) | Trigger |
|---|---|---|---|
| `evaluation.submitted` | EvaluationsModule | DashboardModule (WebSocket broadcast) | Panel member submits score |
| `campaign.closed` | CampaignsModule (cron) | RecognitionModule, NotificationsModule | Automated phase transition to Closed |
| `user.deactivated` | UsersModule | AuthModule (session invalidation) | Admin deactivates user |
| `user.roleChanged` | UsersModule | AuthModule (session invalidation) | Admin changes user role |

## Module Layering

```
Layer 1 (Foundation):    CommonModule, FileStorageModule, NotificationsModule
Layer 2 (Core Domain):   AuthModule, UsersModule, CategoriesModule
Layer 3 (Business):      CampaignsModule, IdeasModule
Layer 4 (Evaluation):    EvaluationsModule, CommentsModule
Layer 5 (Aggregation):   DashboardModule, AnalyticsModule, RecognitionModule
```

Each layer may depend on layers below it but not above it.
