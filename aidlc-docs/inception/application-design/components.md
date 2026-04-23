# Components — Ideation Portal

## Backend Components (NestJS Modules)

### 1. AuthModule
**Purpose**: Handle user authentication, session management, and password operations
**Responsibilities**:
- User login with email/password
- Session creation and validation (secure cookies)
- Forced password change on first login
- Password change for authenticated users
- Brute-force protection (login attempt tracking)
- Session invalidation (on deactivation, role change, logout)
- JWT/session token validation middleware

### 2. UsersModule
**Purpose**: Manage user accounts and roles
**Responsibilities**:
- Register new users with default password (admin only)
- List users (active/deactivated)
- Deactivate user accounts
- Change user roles (Employee, Panel Member, Admin)
- User profile retrieval
- Trigger session invalidation on deactivation/role change

### 3. CampaignsModule
**Purpose**: Manage innovation campaign lifecycle
**Responsibilities**:
- Create campaigns with phase transition dates
- List campaigns (filtered by status)
- Campaign detail retrieval
- Automated phase transitions via scheduled tasks (@nestjs/schedule)
- Campaign status validation for dependent operations
- Category association per campaign

### 4. CategoriesModule
**Purpose**: Manage idea categories
**Responsibilities**:
- CRUD operations on categories (admin only)
- Deactivate categories (soft delete)
- List active categories (for submission forms)
- Category validation for idea submission

### 5. IdeasModule
**Purpose**: Handle idea submission and draft management
**Responsibilities**:
- Create and submit ideas (within active campaigns)
- Save/update drafts
- List ideas (by campaign, by submitter, by status)
- Idea detail retrieval with attachments
- Validate campaign is in Active phase for submissions
- File attachment management (upload to S3)

### 6. EvaluationsModule
**Purpose**: Handle idea scoring by panel members
**Responsibilities**:
- Submit evaluation scores (feasibility, impact, innovation)
- Validate campaign is in Evaluation phase
- Enforce one-evaluation-per-panel-member-per-idea rule
- Hide other evaluators' scores until own submission
- Calculate and return aggregated scores
- List evaluations per idea (admin: per-evaluator breakdown)

### 7. CommentsModule
**Purpose**: Manage comments on ideas
**Responsibilities**:
- Create comments on submitted ideas
- List comments per idea (chronological)
- Delete comments (admin moderation)
- Comment validation (non-empty)

### 8. DashboardModule
**Purpose**: Provide aggregated data for dashboards and leaderboards
**Responsibilities**:
- Aggregated scores per idea within a campaign
- Leaderboard ranking by composite score
- Multi-dimensional filtering/sorting
- Enforce visibility rules (employees see scores only after campaign closes)
- WebSocket gateway for real-time updates

### 9. AnalyticsModule
**Purpose**: Provide analytics and reporting capabilities
**Responsibilities**:
- Top-performing ideas per campaign
- Comparative analysis across evaluation dimensions
- Per-evaluator breakdown (admin only)
- CSV export of campaign analytics data

### 10. RecognitionModule
**Purpose**: Manage recognition of top ideas
**Responsibilities**:
- Identify top 3 ideas when campaign closes
- Assign badges (Gold, Silver, Bronze)
- Trigger email notifications via SES
- Recognition wall data (historical across campaigns)
- Certificate data endpoint for client-side PDF generation

### 11. NotificationsModule
**Purpose**: Handle email notifications
**Responsibilities**:
- Send recognition emails via AWS SES
- Email template management
- Failed delivery logging

### 12. FileStorageModule
**Purpose**: Handle file upload/download operations
**Responsibilities**:
- Upload files to AWS S3
- Generate pre-signed URLs for downloads
- File type and size validation
- Encryption at rest enforcement

### 13. CommonModule (Shared/Cross-cutting)
**Purpose**: Shared infrastructure and cross-cutting concerns
**Responsibilities**:
- Global error handler (catch-all, generic error responses)
- Structured logging (correlation IDs, timestamps, log levels)
- Request validation pipes (input validation, sanitization)
- HTTP security headers middleware
- Rate limiting middleware
- Role-based access control guards
- WebSocket authentication

---

## Frontend Components (React Feature-Based)

### 1. Auth Feature
**Purpose**: Login, password change, session management
**Pages**: LoginPage, ChangePasswordPage
**Components**: LoginForm, ChangePasswordForm, AuthGuard

### 2. Ideas Feature
**Purpose**: Idea submission, drafts, idea detail view
**Pages**: SubmitIdeaPage, MyIdeasPage, IdeaDetailPage
**Components**: IdeaForm, DraftList, IdeaCard, AttachmentUploader, AttachmentViewer

### 3. Campaigns Feature
**Purpose**: Campaign browsing and management
**Pages**: CampaignListPage, CampaignDetailPage, CreateCampaignPage (admin)
**Components**: CampaignCard, CampaignForm, CampaignStatusBadge, CampaignTimeline

### 4. Evaluation Feature
**Purpose**: Idea evaluation and scoring
**Pages**: EvaluationPoolPage, EvaluateIdeaPage
**Components**: ScoringForm, ScoreBadge, EvaluationSummary

### 5. Dashboard Feature
**Purpose**: Dashboards and leaderboards
**Pages**: DashboardPage, LeaderboardPage
**Components**: ScoreTable, LeaderboardRow, DimensionFilter, CompositeScoreChart

### 6. Analytics Feature
**Purpose**: Analytics views and exports (admin)
**Pages**: AnalyticsPage
**Components**: BarChart, RadarChart, EvaluatorBreakdownTable, ExportButton

### 7. Recognition Feature
**Purpose**: Recognition wall and certificates
**Pages**: RecognitionWallPage
**Components**: RecognitionCard, BadgeIcon, CertificateGenerator (jsPDF)

### 8. Admin Feature
**Purpose**: User management, category management, system settings
**Pages**: UserManagementPage, CategoryManagementPage, SettingsPage
**Components**: UserTable, UserForm, CategoryTable, CategoryForm, SettingsForm

### 9. Comments Feature
**Purpose**: Commenting on ideas (shared across pages)
**Components**: CommentList, CommentForm, CommentItem

### 10. Shared Components
**Purpose**: Reusable UI components and utilities
**Components**: Navbar, Sidebar, RoleBasedRoute, LoadingSpinner, ErrorBoundary, ConfirmDialog, Pagination, Toast/Notification
**Hooks**: useAuth, useWebSocket, plus TanStack Query hooks (useQuery/useMutation wrappers per feature)
**Services**: apiClient (Axios instance with interceptors), TanStack QueryClient configuration
**Types**: ApiResponse\<T\>, PaginatedResponse\<T\>, ApiErrorResponse (shared with backend)
