# Frontend Components — Unit 4: Frontend — UI Design and Layout

## Overview
Complete component hierarchy, props, state, and structure for all React features. Built with Vite + React + TypeScript + Tailwind CSS + React Hook Form + Zod + Chart.js + React Quill.

---

## 1. Project Structure

```
frontend/
  public/
    favicon.ico
    logo.svg
  src/
    main.tsx                    # App entry point
    App.tsx                     # Root component with router
    index.css                   # Tailwind imports + global styles
    vite-env.d.ts
    types/                      # Shared TypeScript interfaces
      index.ts                  # All domain entity types (from domain-entities.md)
      enums.ts                  # Role, CampaignPhase, IdeaStatus, ScoreCategory, RecognitionBadge
    mocks/                      # Mock data for Unit 4
      users.ts
      campaigns.ts
      categories.ts
      ideas.ts
      evaluations.ts
      comments.ts
      dashboard.ts
      analytics.ts
      recognition.ts
      certificates.ts
      index.ts                  # Re-exports all mock data
    context/
      AuthContext.tsx            # Authentication context provider
    hooks/
      useAuth.ts                # Auth hook (wraps AuthContext)
    features/
      auth/
        pages/
          LoginPage.tsx
          ChangePasswordPage.tsx
        components/
          LoginForm.tsx
          ChangePasswordForm.tsx
      ideas/
        pages/
          SubmitIdeaPage.tsx
          MyIdeasPage.tsx
          IdeaDetailPage.tsx
        components/
          IdeaForm.tsx
          DraftList.tsx
          IdeaCard.tsx
          AttachmentUploader.tsx
          AttachmentViewer.tsx
      campaigns/
        pages/
          CampaignListPage.tsx
          CampaignDetailPage.tsx
          CreateCampaignPage.tsx
        components/
          CampaignCard.tsx
          CampaignForm.tsx
          CampaignStatusBadge.tsx
          CampaignTimeline.tsx
      evaluation/
        pages/
          EvaluationPoolPage.tsx
          EvaluateIdeaPage.tsx
        components/
          ScoringForm.tsx
          ScoreBadge.tsx
          EvaluationSummary.tsx
      dashboard/
        pages/
          DashboardPage.tsx
          LeaderboardPage.tsx
        components/
          ScoreTable.tsx
          LeaderboardRow.tsx
          DimensionFilter.tsx
          CompositeScoreChart.tsx
          LiveIndicator.tsx
      analytics/
        pages/
          AnalyticsPage.tsx
        components/
          BarChart.tsx
          RadarChart.tsx
          EvaluatorBreakdownTable.tsx
          ExportButton.tsx
      recognition/
        pages/
          RecognitionWallPage.tsx
        components/
          RecognitionCard.tsx
          BadgeIcon.tsx
          CertificatePreviewModal.tsx
      admin/
        pages/
          UserManagementPage.tsx
          CategoryManagementPage.tsx
          SettingsPage.tsx
        components/
          UserTable.tsx
          UserForm.tsx
          CategoryTable.tsx
          CategoryForm.tsx
          SettingsForm.tsx
      comments/
        components/
          CommentList.tsx
          CommentForm.tsx
          CommentItem.tsx
    shared/
      components/
        Sidebar.tsx
        SidebarOverlay.tsx
        RoleBasedRoute.tsx
        AuthRoute.tsx
        PageLayout.tsx
        PageHeader.tsx
        LoadingSpinner.tsx
        ErrorBoundary.tsx
        ConfirmDialog.tsx
        Pagination.tsx
        Toast.tsx
        ToastContainer.tsx
  tailwind.config.js
  postcss.config.js
  tsconfig.json
  tsconfig.node.json
  vite.config.ts
  package.json
  .env.example
```

---

## 2. Shared Components

### Sidebar
```typescript
// Props: none (reads from AuthContext)
// State: none (mobile toggle managed by parent layout)
// Behavior:
//   - Renders logo/branding at top
//   - Filters NAV_ITEMS by user.role (BR-FE-01)
//   - Highlights active item via useLocation()
//   - Renders user profile section at bottom (name, role badge, logout)
//   - Width: 256px fixed
```

### SidebarOverlay
```typescript
// Props: { isOpen: boolean; onClose: () => void }
// Behavior:
//   - Renders Sidebar inside a slide-in overlay (mobile/tablet)
//   - Backdrop click calls onClose
//   - Transition: slide from left, 300ms
```

### RoleBasedRoute
```typescript
// Props: { allowedRoles: Role[]; children: React.ReactNode }
// Behavior:
//   - Reads user from AuthContext
//   - If user.role in allowedRoles → render children
//   - Else → Navigate to role default route (BR-FE-02)
```

### AuthRoute
```typescript
// Props: { children: React.ReactNode }
// Behavior:
//   - If not authenticated → Navigate to /login
//   - If requiresPasswordChange → Navigate to /change-password
//   - Else → render children
```

### PageLayout
```typescript
// Props: { children: React.ReactNode }
// State: { sidebarOpen: boolean } (for mobile toggle)
// Behavior:
//   - Desktop (≥1024px): Sidebar always visible, content with ml-64
//   - Tablet/Mobile (<1024px): Hamburger button, SidebarOverlay
//   - Renders children in main content area with padding
```

### PageHeader
```typescript
// Props: { title: string; breadcrumbs?: { label: string; path?: string }[]; actions?: React.ReactNode }
// Behavior:
//   - Renders page title (h1)
//   - Optional breadcrumb trail
//   - Optional action buttons area (right-aligned)
```

### LoadingSpinner
```typescript
// Props: { size?: 'sm' | 'md' | 'lg'; className?: string }
// Behavior: Renders animated spinner SVG, centered
```

### ErrorBoundary
```typescript
// Props: { children: React.ReactNode; fallback?: React.ReactNode }
// State: { hasError: boolean; error: Error | null }
// Behavior:
//   - Catches unhandled errors in children
//   - Shows fallback UI with "Something went wrong" message and "Try Again" button
//   - Logs error to console
```

### ConfirmDialog
```typescript
// Props: {
//   isOpen: boolean;
//   title: string;
//   message: string;
//   confirmLabel?: string;    // default: "Confirm"
//   cancelLabel?: string;     // default: "Cancel"
//   variant?: 'danger' | 'default';  // danger = red confirm button
//   onConfirm: () => void;
//   onCancel: () => void;
// }
// Behavior: Modal overlay, backdrop click cancels, Escape key cancels
```

### Pagination
```typescript
// Props: {
//   currentPage: number;
//   totalPages: number;
//   pageSize: number;
//   onPageChange: (page: number) => void;
//   onPageSizeChange: (size: number) => void;
// }
// Behavior:
//   - Page number buttons (1, 2, ... N)
//   - Previous/Next arrows
//   - Page size selector: 10, 25, 50
//   - Current page highlighted blue
```

### Toast / ToastContainer
```typescript
// Toast Props: {
//   id: string;
//   type: 'success' | 'error' | 'warning';
//   message: string;
//   onDismiss: (id: string) => void;
// }
// ToastContainer: renders stacked toasts in top-right corner
// Behavior:
//   - Success: green, auto-dismiss 5s
//   - Error: red, manual dismiss
//   - Warning: yellow, auto-dismiss 8s
```

---

## 3. Auth Feature Components

### LoginPage
```typescript
// Route: /login
// Layout: Centered card (no sidebar)
// Renders: LoginForm
```

### LoginForm
```typescript
// Props: none
// State: managed by React Hook Form + Zod
// Zod Schema: { email: z.string().email(), password: z.string().min(1) }
// Fields: Email input, Password input, Submit button
// Behavior:
//   - On submit: call AuthContext.login(dto)
//   - Show field-level validation errors
//   - Show toast on login failure
```

### ChangePasswordPage
```typescript
// Route: /change-password
// Layout: Centered card (no sidebar)
// Renders: ChangePasswordForm
```

### ChangePasswordForm
```typescript
// Props: none
// Zod Schema: {
//   currentPassword: z.string().min(1),
//   newPassword: z.string().min(8),
//   confirmPassword: z.string()
// }.refine(data => data.newPassword === data.confirmPassword)
// Fields: Current password, New password, Confirm password, Submit button
// Behavior: On submit → AuthContext.changePassword(dto) → redirect
```

---

## 4. Ideas Feature Components

### SubmitIdeaPage
```typescript
// Route: /ideas/submit?campaignId=X
// Layout: PageLayout + PageHeader("Submit Idea")
// Renders: IdeaForm
```

### IdeaForm
```typescript
// Props: { campaignId: string; draft?: Idea; mode: 'create' | 'edit' }
// Zod Schema (submit): BR-FE-07 rules
// Zod Schema (draft): partial — only campaignId required
// Fields:
//   - Title: text input (max 200)
//   - Description: React Quill editor
//   - Category: select dropdown (from mock categories)
//   - Expected Impact: textarea
//   - Implementation Approach: textarea (optional)
//   - AttachmentUploader
// Buttons: "Save Draft" (partial validation), "Submit" (full validation)
```

### MyIdeasPage
```typescript
// Route: /ideas/my
// Layout: PageLayout + PageHeader("My Ideas")
// Renders: list of IdeaCard components
```

### IdeaCard
```typescript
// Props: { idea: Idea; onEdit?: (id: string) => void; onSubmit?: (id: string) => void }
// Behavior:
//   - Shows title, category, status badge, date
//   - DRAFT: "Resume Editing" + "Submit" buttons
//   - SUBMITTED: no action buttons
//   - Click card body → navigate to /ideas/:id
```

### IdeaDetailPage
```typescript
// Route: /ideas/:id
// Layout: PageLayout + PageHeader(idea.title)
// Renders:
//   - Idea content (title, description HTML, category, impact, approach)
//   - AttachmentViewer
//   - EvaluationSummary (if scores visible per BR-FE-13)
//   - CommentList + CommentForm
```

### AttachmentUploader
```typescript
// Props: { attachments: File[]; onChange: (files: File[]) => void; maxFiles?: number }
// Behavior:
//   - Drag-and-drop zone + file picker button
//   - Client-side validation: type (BR-FE-10), size (max 10MB), count (max 10)
//   - Shows file list with name, size, remove button
//   - Shows validation errors inline
```

### AttachmentViewer
```typescript
// Props: { attachments: FileMetadata[] }
// Behavior:
//   - List of files with type icon, filename, size
//   - Click → [Unit 4: mock] show toast "Download available after API integration"
```

---

## 5. Campaigns Feature Components

### CampaignListPage
```typescript
// Route: /campaigns
// Layout: PageLayout + PageHeader("Campaigns", actions: "Create Campaign" button for Admin)
// Renders: grid of CampaignCard components, filtered by role (BR-FE-04)
```

### CampaignCard
```typescript
// Props: { campaign: Campaign }
// Behavior:
//   - Shows name, description (truncated 150 chars), CampaignStatusBadge
//   - Shows remaining time for ACTIVE campaigns
//   - Click → navigate to /campaigns/:id
```

### CampaignDetailPage
```typescript
// Route: /campaigns/:id
// Layout: PageLayout + PageHeader(campaign.name)
// Renders:
//   - Full description, CampaignTimeline, CampaignStatusBadge
//   - Category list
//   - Contextual action buttons based on phase + role
```

### CreateCampaignPage
```typescript
// Route: /campaigns/create (Admin only)
// Layout: PageLayout + PageHeader("Create Campaign")
// Renders: CampaignForm
```

### CampaignForm
```typescript
// Props: none
// Zod Schema: {
//   name: z.string().min(1).max(200),
//   description: z.string().min(1),
//   activeStartDate: z.string().datetime(),
//   evaluationStartDate: z.string().datetime(),
//   closedDate: z.string().datetime(),
//   categoryIds: z.array(z.string()).min(1)
// } with refinement: activeStart < evaluationStart < closedDate, all future
// Fields: Name, Description textarea, 3 date pickers, Category multi-select
```

### CampaignStatusBadge
```typescript
// Props: { phase: CampaignPhase }
// Behavior: Renders colored badge per BR-FE-05
```

### CampaignTimeline
```typescript
// Props: { campaign: Campaign }
// Behavior:
//   - Horizontal 4-step timeline: Draft → Active → Evaluation → Closed
//   - Current phase: primary blue highlight
//   - Past phases: checkmark icon, green
//   - Future phases: gray
//   - Each step shows scheduled date below
```

---

## 6. Evaluation Feature Components

### EvaluationPoolPage
```typescript
// Route: /evaluation (Panel Member only)
// Layout: PageLayout + PageHeader("Evaluation Pool")
// State: { categoryFilter: string | null }
// Renders:
//   - Category filter dropdown
//   - List of ideas in EVALUATION phase campaigns
//   - Each idea: title, category, date, "Evaluated"/"Evaluate" badge/button
```

### EvaluateIdeaPage
```typescript
// Route: /evaluation/:ideaId (Panel Member only)
// Layout: PageLayout + PageHeader("Evaluate Idea")
// Renders:
//   - Idea detail (read-only)
//   - ScoringForm
//   - After submission: EvaluationSummary
```

### ScoringForm
```typescript
// Props: { ideaId: string; onSubmit: (dto: CreateEvaluationDto) => void }
// Zod Schema: {
//   feasibility: z.nativeEnum(ScoreCategory),
//   impact: z.nativeEnum(ScoreCategory),
//   innovation: z.nativeEnum(ScoreCategory),
//   comment: z.string().max(1000).optional()
// }
// Fields:
//   - Feasibility: 3 radio buttons (Low/Medium/High) with colored indicators
//   - Impact: 3 radio buttons
//   - Innovation: 3 radio buttons
//   - Comment: optional textarea with char counter
//   - Submit button (disabled until all 3 scores selected)
```

### ScoreBadge
```typescript
// Props: { score: ScoreCategory }
// Behavior:
//   - LOW: red badge
//   - MEDIUM: yellow badge
//   - HIGH: green badge
```

### EvaluationSummary
```typescript
// Props: { summary: EvaluationSummary }
// Behavior:
//   - Shows average scores per dimension (numeric, 1 decimal)
//   - Shows composite score
//   - Shows evaluation count
//   - Visual bar indicators for each dimension (0-3 scale)
```

---

## 7. Dashboard Feature Components

### DashboardPage
```typescript
// Route: /dashboard/:campaignId
// Layout: PageLayout + PageHeader(campaignName, actions: LiveIndicator)
// Renders:
//   - LiveIndicator
//   - ScoreTable
//   - Tab navigation: "Dashboard" | "Leaderboard"
```

### LeaderboardPage
```typescript
// Route: /leaderboard/:campaignId
// Layout: PageLayout + PageHeader(campaignName, actions: LiveIndicator + DimensionFilter)
// Renders:
//   - DimensionFilter
//   - Leaderboard list (LeaderboardRow per entry)
```

### ScoreTable
```typescript
// Props: { data: DashboardIdeaEntry[]; userRole: Role; campaignPhase: CampaignPhase }
// Behavior:
//   - Table with sortable columns
//   - Score columns show "—" when not visible (BR-FE-13)
//   - Click row → navigate to /ideas/:ideaId
```

### LeaderboardRow
```typescript
// Props: { entry: LeaderboardEntry; rank: number }
// Behavior:
//   - Rank number, title, category, submitter, scores
//   - Top 3: colored left border (gold/silver/bronze)
//   - Click → navigate to /ideas/:ideaId
```

### DimensionFilter
```typescript
// Props: { value: string; onChange: (dimension: string) => void }
// Behavior: Dropdown with options: Composite, Feasibility, Impact, Innovation
```

### CompositeScoreChart
```typescript
// Props: { data: DashboardIdeaEntry[] }
// Behavior: Horizontal bar chart (Chart.js) showing composite scores
```

### LiveIndicator
```typescript
// Props: { lastUpdated?: string }
// Behavior:
//   - Green dot + "Live" text + timestamp
//   - Format: "Live • Last updated: HH:MM:SS"
//   - [Unit 4: mock] Static timestamp
```

---

## 8. Analytics Feature Components

### AnalyticsPage
```typescript
// Route: /analytics/:campaignId (Admin only)
// Layout: PageLayout + PageHeader("Campaign Analytics")
// State: { selectedIdeas: string[]; drilldownIdeaId: string | null }
// Renders:
//   - Campaign selector dropdown
//   - BarChart (top ideas by composite score)
//   - RadarChart (selected ideas comparison)
//   - Idea selection checkboxes for radar chart
//   - EvaluatorBreakdownTable (for drilldown idea)
//   - ExportButton
```

### BarChart
```typescript
// Props: { data: AnalyticsIdeaEntry[] }
// Behavior: Horizontal bar chart (Chart.js/react-chartjs-2)
//   - X-axis: composite score (0-3)
//   - Y-axis: idea titles
//   - Sorted descending by score
//   - Professional blue color scheme
```

### RadarChart
```typescript
// Props: { data: DimensionComparisonEntry[] }
// Behavior: Radar/spider chart (Chart.js/react-chartjs-2)
//   - 3 axes: Feasibility, Impact, Innovation
//   - One dataset per selected idea (different colors)
//   - Scale: 0-3
//   - Legend showing idea titles
```

### EvaluatorBreakdownTable
```typescript
// Props: { data: EvaluatorBreakdown[]; ideaTitle: string }
// Behavior:
//   - Table: Evaluator Name, Feasibility, Impact, Innovation, Comment, Date
//   - Each score cell shows ScoreBadge
```

### ExportButton
```typescript
// Props: { campaignId: string; disabled?: boolean }
// Behavior:
//   - "Export CSV" button with download icon
//   - [Unit 4: mock] Click shows toast "Export available after API integration"
```

---

## 9. Recognition Feature Components

### RecognitionWallPage
```typescript
// Route: /recognition
// Layout: PageLayout + PageHeader("Recognition Wall")
// Renders:
//   - Recognition entries grouped by campaign (most recent first)
//   - Campaign group header: campaign name + date
//   - RecognitionCard for each entry
```

### RecognitionCard
```typescript
// Props: { entry: RecognitionEntry; isOwnIdea: boolean }
// Behavior:
//   - BadgeIcon (gold/silver/bronze)
//   - Idea title, submitter name, composite score
//   - Click → navigate to /ideas/:ideaId
//   - IF isOwnIdea → "Download Certificate" button
//     → Opens CertificatePreviewModal
```

### BadgeIcon
```typescript
// Props: { badge: RecognitionBadge; size?: 'sm' | 'md' | 'lg' }
// Behavior:
//   - SVG icon with metallic gradient fill
//   - GOLD: #FFD700 gradient
//   - SILVER: #C0C0C0 gradient
//   - BRONZE: #CD7F32 gradient
//   - Includes rank number (1, 2, 3) centered in icon
```

### CertificatePreviewModal
```typescript
// Props: { isOpen: boolean; data: CertificateData; onClose: () => void }
// Behavior:
//   - Modal with certificate layout preview:
//     - Decorative border
//     - Organization branding header (logo + "Certificate of Recognition")
//     - Recipient name (large, centered)
//     - "For the idea: [idea title]"
//     - "Ranked [1st/2nd/3rd] in [campaign name]"
//     - Badge icon
//     - Date
//   - "Download PDF" button
//     - [Unit 4: mock] Shows toast "PDF generation available after integration"
//   - "Close" button
```

---

## 10. Admin Feature Components

### UserManagementPage
```typescript
// Route: /admin/users (Admin only)
// Layout: PageLayout + PageHeader("User Management", actions: "Register User" button)
// Renders: UserTable + Pagination
// "Register User" → opens UserForm modal
```

### UserTable
```typescript
// Props: { users: User[]; onChangeRole: (id, role) => void; onDeactivate: (id) => void }
// Behavior:
//   - Columns: Name, Email, Role, Status, Actions
//   - Deactivated rows: grayed out, "Deactivated" badge
//   - Role change: dropdown trigger → ConfirmDialog
//   - Deactivate: button → ConfirmDialog (variant: danger)
```

### UserForm
```typescript
// Props: { isOpen: boolean; onClose: () => void; onSubmit: (dto: CreateUserDto) => void }
// Zod Schema: BR-FE-22 rules
// Fields: Name input, Email input, Role dropdown
// Modal with form, Cancel + Submit buttons
```

### CategoryManagementPage
```typescript
// Route: /admin/categories (Admin only)
// Layout: PageLayout + PageHeader("Category Management", actions: "Create Category" button)
// Renders: CategoryTable + Pagination
```

### CategoryTable
```typescript
// Props: { categories: Category[]; onEdit: (cat) => void; onDeactivate: (id) => void }
// Columns: Name, Description, Status, Campaign, Actions
```

### CategoryForm
```typescript
// Props: { isOpen: boolean; category?: Category; onClose: () => void; onSubmit: (dto) => void }
// Zod Schema: { name: z.string().min(1).max(100), description: z.string().max(500).optional() }
// Mode: create (empty) or edit (pre-filled)
```

### SettingsPage
```typescript
// Route: /admin/settings (Admin only)
// Layout: PageLayout + PageHeader("System Settings")
// Renders: SettingsForm
```

### SettingsForm
```typescript
// Props: none
// Fields:
//   - File upload size limit: number input (MB)
//   - Session timeout: number input (minutes)
//   - System health: read-only status card
// Save button → ConfirmDialog → success toast
```

---

## 11. Comments Feature Components

### CommentList
```typescript
// Props: { comments: Comment[]; currentUserRole: Role; onDelete?: (id: string) => void }
// Behavior: Renders CommentItem for each comment (chronological)
```

### CommentItem
```typescript
// Props: { comment: Comment; canDelete: boolean; onDelete?: (id: string) => void }
// Behavior:
//   - Author name + role badge (colored: Employee=blue, Panel Member=green, Admin=red)
//   - Timestamp (relative: "2 hours ago")
//   - Comment content
//   - Delete icon (if canDelete) → triggers onDelete
```

### CommentForm
```typescript
// Props: { onSubmit: (content: string) => void }
// State: { content: string }
// Behavior:
//   - Textarea with placeholder "Add a comment..."
//   - Character counter (X / 2000)
//   - Submit button disabled when empty
//   - Clears after successful submit
```

---

## 12. Routing Configuration

```typescript
// App.tsx route structure
<Routes>
  {/* Public routes */}
  <Route path="/login" element={<LoginPage />} />

  {/* Password change (authenticated but no role check) */}
  <Route path="/change-password" element={<AuthRoute><ChangePasswordPage /></AuthRoute>} />

  {/* Protected routes */}
  <Route element={<AuthRoute><PageLayout /></AuthRoute>}>
    {/* All roles */}
    <Route path="/campaigns" element={<CampaignListPage />} />
    <Route path="/campaigns/:id" element={<CampaignDetailPage />} />
    <Route path="/dashboard/:campaignId" element={<DashboardPage />} />
    <Route path="/leaderboard/:campaignId" element={<LeaderboardPage />} />
    <Route path="/recognition" element={<RecognitionWallPage />} />
    <Route path="/ideas/:id" element={<IdeaDetailPage />} />

    {/* Employee only */}
    <Route element={<RoleBasedRoute allowedRoles={[Role.EMPLOYEE]} />}>
      <Route path="/ideas/submit" element={<SubmitIdeaPage />} />
      <Route path="/ideas/my" element={<MyIdeasPage />} />
    </Route>

    {/* Panel Member only */}
    <Route element={<RoleBasedRoute allowedRoles={[Role.PANEL_MEMBER]} />}>
      <Route path="/evaluation" element={<EvaluationPoolPage />} />
      <Route path="/evaluation/:ideaId" element={<EvaluateIdeaPage />} />
    </Route>

    {/* Admin only */}
    <Route element={<RoleBasedRoute allowedRoles={[Role.ADMIN]} />}>
      <Route path="/campaigns/create" element={<CreateCampaignPage />} />
      <Route path="/analytics/:campaignId" element={<AnalyticsPage />} />
      <Route path="/admin/users" element={<UserManagementPage />} />
      <Route path="/admin/categories" element={<CategoryManagementPage />} />
      <Route path="/admin/settings" element={<SettingsPage />} />
    </Route>

    {/* Default redirect */}
    <Route path="/" element={<Navigate to="/campaigns" />} />
    <Route path="*" element={<Navigate to="/campaigns" />} />
  </Route>
</Routes>
```

---

## 13. Tailwind Theme Configuration

```javascript
// tailwind.config.js — key customizations
{
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#eff6ff',
          100: '#dbeafe',
          200: '#bfdbfe',
          300: '#93c5fd',
          400: '#60a5fa',
          500: '#3b82f6',   // main primary blue
          600: '#2563eb',
          700: '#1d4ed8',
          800: '#1e40af',
          900: '#1e3a8a',
        },
        gold: '#FFD700',
        silver: '#C0C0C0',
        bronze: '#CD7F32',
      },
      width: {
        sidebar: '256px',
      },
    },
  },
}
```

---

## 14. Responsive Breakpoints

| Breakpoint | Width | Sidebar | Layout |
|---|---|---|---|
| Mobile | < 768px | Hidden (hamburger overlay) | Single column, full width |
| Tablet | 768px – 1023px | Hidden (hamburger overlay) | Two column where appropriate |
| Desktop | ≥ 1024px | Always visible (256px) | Content area with ml-64 |

---

## 15. Dependencies (package.json)

| Package | Purpose |
|---|---|
| react, react-dom | Core React |
| react-router-dom | Client-side routing |
| typescript | Type safety |
| tailwindcss, postcss, autoprefixer | Styling |
| react-hook-form | Form state management |
| @hookform/resolvers | Zod resolver for RHF |
| zod | Schema validation |
| chart.js, react-chartjs-2 | Charts (bar, radar) |
| react-quill | Rich text editor |
| react-icons | Icon library |
| clsx | Conditional class names |
| date-fns | Date formatting |
