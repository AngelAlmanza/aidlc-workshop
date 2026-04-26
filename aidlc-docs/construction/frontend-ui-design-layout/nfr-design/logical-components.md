# Logical Components — Unit 4: Frontend — UI Design and Layout

## Overview
Logical component breakdown of the React frontend application, showing the component hierarchy, context providers, and module dependencies.

---

## 1. Application Shell

### Component Tree (Root)
```
<React.StrictMode>
  <BrowserRouter>
    <ErrorBoundary>
      <AuthProvider>
        <ToastProvider>
          <Routes>
            {/* Public */}
            <Route path="/login" element={<LoginPage />} />

            {/* Password change */}
            <Route path="/change-password" element={<AuthRoute><ChangePasswordPage /></AuthRoute>} />

            {/* Authenticated + PageLayout */}
            <Route element={<AuthRoute><PageLayout /></AuthRoute>}>
              {/* All roles */}
              <Route path="/campaigns" element={<CampaignListPage />} />
              <Route path="/campaigns/:id" element={<CampaignDetailPage />} />
              <Route path="/dashboard/:campaignId" element={<DashboardPage />} />
              <Route path="/leaderboard/:campaignId" element={<LeaderboardPage />} />
              <Route path="/recognition" element={<RecognitionWallPage />} />
              <Route path="/ideas/:id" element={<IdeaDetailPage />} />

              {/* Employee */}
              <Route element={<RoleBasedRoute allowedRoles={[Role.EMPLOYEE]} />}>
                <Route path="/ideas/submit" element={<SubmitIdeaPage />} />
                <Route path="/ideas/my" element={<MyIdeasPage />} />
              </Route>

              {/* Panel Member */}
              <Route element={<RoleBasedRoute allowedRoles={[Role.PANEL_MEMBER]} />}>
                <Route path="/evaluation" element={<EvaluationPoolPage />} />
                <Route path="/evaluation/:ideaId" element={<EvaluateIdeaPage />} />
              </Route>

              {/* Admin */}
              <Route element={<RoleBasedRoute allowedRoles={[Role.ADMIN]} />}>
                <Route path="/campaigns/create" element={<CreateCampaignPage />} />
                <Route path="/analytics/:campaignId" element={<AnalyticsPage />} />
                <Route path="/admin/users" element={<UserManagementPage />} />
                <Route path="/admin/categories" element={<CategoryManagementPage />} />
                <Route path="/admin/settings" element={<SettingsPage />} />
              </Route>

              {/* Catch-all */}
              <Route path="*" element={<Navigate to="/campaigns" />} />
            </Route>
          </Routes>
          <ToastContainer />
          <DevToolbar />
        </ToastProvider>
      </AuthProvider>
    </ErrorBoundary>
  </BrowserRouter>
</React.StrictMode>
```

---

## 2. Context Providers

### Provider Nesting Order
```
ErrorBoundary          ← Outermost: catches errors from all providers
  AuthProvider         ← Auth state (user, role, login/logout)
    ToastProvider      ← Toast notifications (success/error/warning)
      Router/Routes    ← Page rendering
```

### Context Dependencies
| Context | Depends On | Consumed By |
|---|---|---|
| AuthContext | None | AuthRoute, RoleBasedRoute, Sidebar, DevToolbar, all pages |
| ToastContext | None | All form components, action handlers, error handlers |

---

## 3. Layout Components

### PageLayout
```
PageLayout
  ├── Sidebar (desktop: fixed left, hidden on mobile)
  ├── SidebarOverlay (mobile: slide-in overlay)
  ├── Mobile Header (hamburger button, visible <1024px)
  └── <main> → <Outlet /> (page content)
```

### Sidebar
```
Sidebar
  ├── Logo / Branding (top)
  ├── Navigation Items (filtered by role)
  │   ├── NavItem (icon + label, active highlight)
  │   └── NavItem ...
  └── User Profile Section (bottom)
      ├── User name + role badge
      └── Logout button
```

---

## 4. Feature Module Breakdown

### Auth Feature
```
auth/
  pages/
    LoginPage → LoginForm
    ChangePasswordPage → ChangePasswordForm
  components/
    LoginForm (RHF + loginSchema)
    ChangePasswordForm (RHF + changePasswordSchema)
```
Dependencies: AuthContext, ToastContext

### Ideas Feature
```
ideas/
  pages/
    SubmitIdeaPage → IdeaForm
    MyIdeasPage → IdeaCard[]
    IdeaDetailPage → SafeHtml, AttachmentViewer, EvaluationSummary, CommentList, CommentForm
  components/
    IdeaForm (RHF + ideaSubmitSchema/ideaDraftSchema, React Quill, AttachmentUploader)
    IdeaCard (status badge, action buttons)
    DraftList (filtered IdeaCard list)
    AttachmentUploader (drag-drop, file validation)
    AttachmentViewer (file list with icons)
```
Dependencies: AuthContext, ToastContext, mockIdeas, mockCategories, Comments feature

### Campaigns Feature
```
campaigns/
  pages/
    CampaignListPage → CampaignCard[]
    CampaignDetailPage → CampaignTimeline, CampaignStatusBadge
    CreateCampaignPage → CampaignForm
  components/
    CampaignCard (name, description, status badge)
    CampaignForm (RHF + campaignSchema, date pickers, category multi-select)
    CampaignStatusBadge (colored badge by phase)
    CampaignTimeline (4-step horizontal timeline)
```
Dependencies: AuthContext, ToastContext, mockCampaigns, mockCategories

### Evaluation Feature
```
evaluation/
  pages/
    EvaluationPoolPage → idea list with category filter
    EvaluateIdeaPage → idea detail (read-only) + ScoringForm → EvaluationSummary
  components/
    ScoringForm (RHF + evaluationSchema, radio groups)
    ScoreBadge (colored LOW/MEDIUM/HIGH)
    EvaluationSummary (averages, composite, bar indicators)
```
Dependencies: AuthContext, ToastContext, mockIdeas, mockEvaluations

### Dashboard Feature
```
dashboard/
  pages/
    DashboardPage → LiveIndicator, ScoreTable
    LeaderboardPage → DimensionFilter, LeaderboardRow[]
  components/
    ScoreTable (sortable columns, score visibility rules)
    LeaderboardRow (rank, scores, top-3 highlight)
    DimensionFilter (sort dropdown)
    CompositeScoreChart (Chart.js bar chart)
    LiveIndicator (green dot + timestamp)
```
Dependencies: AuthContext, mockDashboardData

### Analytics Feature
```
analytics/
  pages/
    AnalyticsPage → BarChart, RadarChart, EvaluatorBreakdownTable, ExportButton
  components/
    BarChart (Chart.js horizontal bar)
    RadarChart (Chart.js radar/spider)
    EvaluatorBreakdownTable (per-evaluator scores)
    ExportButton (CSV export trigger)
```
Dependencies: AuthContext, ToastContext, mockAnalyticsData

### Recognition Feature
```
recognition/
  pages/
    RecognitionWallPage → RecognitionCard[] grouped by campaign
  components/
    RecognitionCard (badge icon, idea info, certificate button)
    BadgeIcon (SVG with metallic gradient)
    CertificatePreviewModal (certificate layout + download button)
```
Dependencies: AuthContext, ToastContext, mockRecognitionEntries, mockCertificateData

### Admin Feature
```
admin/
  pages/
    UserManagementPage → UserTable, UserForm modal, Pagination
    CategoryManagementPage → CategoryTable, CategoryForm modal, Pagination
    SettingsPage → SettingsForm
  components/
    UserTable (columns, role dropdown, deactivate button)
    UserForm (RHF + createUserSchema, modal)
    CategoryTable (columns, edit/deactivate actions)
    CategoryForm (RHF + categorySchema, modal)
    SettingsForm (number inputs, save button)
```
Dependencies: AuthContext, ToastContext, ConfirmDialog, mockUsers, mockCategories

### Comments Feature
```
comments/
  components/
    CommentList → CommentItem[]
    CommentItem (author, role badge, timestamp, content, delete button for admin)
    CommentForm (RHF + commentSchema, character counter)
```
Dependencies: AuthContext, ToastContext, ConfirmDialog, mockComments

---

## 5. Shared Component Dependencies

```
Shared Components
  ├── Sidebar ← AuthContext (role filtering, user profile, logout)
  ├── SidebarOverlay ← Sidebar
  ├── AuthRoute ← AuthContext
  ├── RoleBasedRoute ← AuthContext
  ├── PageLayout ← Sidebar, SidebarOverlay
  ├── PageHeader ← (standalone)
  ├── LoadingSpinner ← (standalone)
  ├── ErrorBoundary ← (standalone, class component)
  ├── ConfirmDialog ← (standalone, controlled)
  ├── Pagination ← (standalone, controlled)
  ├── Toast ← (standalone)
  └── ToastContainer ← ToastContext
```

---

## 6. Module Dependency Graph

```
                    ErrorBoundary
                         |
                    AuthProvider
                         |
                    ToastProvider
                         |
              +----------+----------+
              |          |          |
           AuthRoute  RoleBasedRoute  DevToolbar
              |          |
           PageLayout    |
              |          |
    +---------+---------+---------+---------+
    |         |         |         |         |
  Auth    Ideas    Campaigns  Evaluation  Dashboard
  Feature Feature  Feature    Feature     Feature
              |         |         |
           +--+--+   +--+--+  +--+--+
           |     |   |     |  |     |
        Analytics Recognition Admin  Comments
        Feature   Feature    Feature Feature
```

### Cross-Feature Dependencies
| Feature | Uses Components From |
|---|---|
| Ideas | Comments (CommentList, CommentForm on IdeaDetailPage) |
| Ideas | Evaluation (EvaluationSummary on IdeaDetailPage) |
| Dashboard | Evaluation (score visibility rules) |
| Recognition | Ideas (navigation to IdeaDetailPage) |

---

## 7. Third-Party Library Integration Points

| Library | Integrated In | Components |
|---|---|---|
| React Router | App.tsx | Routes, Navigate, useNavigate, useParams, useLocation |
| React Hook Form | All form components | useForm, register, handleSubmit, formState |
| Zod | All form schemas | z.object, z.string, z.nativeEnum, z.refine |
| Chart.js | Dashboard, Analytics | BarChart, RadarChart, CompositeScoreChart |
| React Quill | Ideas | IdeaForm (description field) |
| DOMPurify | Ideas, Comments | SafeHtml component |
| react-icons | Sidebar, badges, buttons | HiMenu, HiX, HiChevronLeft, etc. |
| clsx | All components | Conditional Tailwind class composition |
| date-fns | Timestamps, timelines | format, formatDistanceToNow, isAfter, isBefore |
