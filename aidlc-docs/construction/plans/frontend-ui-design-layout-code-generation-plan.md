# Code Generation Plan — Unit 4: Frontend — UI Design and Layout

## Unit Context
- **Unit**: Unit 4 — Frontend — UI Design and Layout
- **Stories**: All 28 stories (UI layer)
- **Dependencies**: None (mock data, standalone operation)
- **Tech Stack**: React 18, TypeScript, Vite 5, Tailwind CSS 3, React Hook Form 7, Zod 3, Chart.js 4, React Quill 2, DOMPurify 3, react-icons, clsx, date-fns
- **Code Location**: `frontend/` (workspace root)

## Story Traceability

| Step | Stories Covered |
|---|---|
| Steps 1-2 | Foundation (all stories) |
| Steps 3-4 | Foundation — types, enums, mock data (all stories) |
| Steps 5-6 | Shared components + layout (all stories) |
| Steps 7-8 | US-01 to US-07 (Auth & User Management UI) |
| Steps 9-10 | US-08 to US-10 (Idea Submission UI) |
| Steps 11-12 | US-11 to US-13 (Campaign Management UI) |
| Steps 13-14 | US-14 to US-16 (Evaluation UI) |
| Steps 15-16 | US-19, US-20 (Dashboard & Leaderboard UI) |
| Steps 17-18 | US-21, US-22 (Analytics UI) |
| Steps 19-20 | US-23 to US-26 (Recognition UI) |
| Steps 21-22 | US-17, US-18 (Comments UI) |
| Steps 23-24 | US-27, US-28 (Admin UI) |
| Step 25 | App root, routing, DevToolbar |
| Step 26 | Code generation summary |

---

## Step 1: Project Scaffolding & Configuration
- [x] Scaffold Vite + React + TypeScript project in `frontend/`
- [x] Install all dependencies (react-router-dom, tailwindcss, postcss, autoprefixer, react-hook-form, @hookform/resolvers, zod, chart.js, react-chartjs-2, react-quill, dompurify, @types/dompurify, react-icons, clsx, date-fns)
- [x] Configure `vite.config.ts` (port 3000, proxy, path alias, no source maps in build)
- [x] Configure `tailwind.config.js` (custom colors: primary blue palette, gold, silver, bronze; sidebar width)
- [x] Configure `postcss.config.js`
- [x] Configure `tsconfig.json` (strict: true, path alias @/)
- [x] Configure `tsconfig.node.json`
- [x] Create `frontend/.env.example`
- [x] Create `frontend/index.html` (entry point)
- [x] Create `frontend/src/index.css` (Tailwind directives + global styles)

## Step 2: ESLint & Prettier Configuration
- [x] Configure `.eslintrc.cjs` (React, TypeScript, hooks rules)
- [x] Configure `.prettierrc` (consistent formatting)

## Step 3: Types & Enums
- [x] Create `frontend/src/types/enums.ts` (Role, CampaignPhase, IdeaStatus, ScoreCategory, RecognitionBadge)
- [x] Create `frontend/src/types/index.ts` (all domain entity interfaces: User, Campaign, Category, Idea, IdeaDetail, Evaluation, EvaluationSummary, EvaluatorBreakdown, Comment, DashboardData, DashboardIdeaEntry, LeaderboardEntry, AnalyticsData, AnalyticsIdeaEntry, DimensionComparisonEntry, RecognitionEntry, CertificateData, FileMetadata, ApiResponse, PaginatedResponse, ApiErrorResponse, all DTOs, NavItem, AuthContextValue)

## Step 4: Mock Data
- [x] Create `frontend/src/mocks/users.ts` (10 mock users: 3 admins, 3 panel members, 4 employees; 1 admin with requiresPasswordChange)
- [x] Create `frontend/src/mocks/campaigns.ts` (4 campaigns: DRAFT, ACTIVE, EVALUATION, CLOSED)
- [x] Create `frontend/src/mocks/categories.ts` (6 categories: 4 active, 2 deactivated)
- [x] Create `frontend/src/mocks/ideas.ts` (12 ideas: mix of DRAFT/SUBMITTED across campaigns)
- [x] Create `frontend/src/mocks/evaluations.ts` (20 evaluations across ideas)
- [x] Create `frontend/src/mocks/comments.ts` (15 comments across ideas)
- [x] Create `frontend/src/mocks/dashboard.ts` (pre-computed dashboard + leaderboard data)
- [x] Create `frontend/src/mocks/analytics.ts` (pre-computed analytics data)
- [x] Create `frontend/src/mocks/recognition.ts` (6 recognition entries from 2 closed campaigns)
- [x] Create `frontend/src/mocks/certificates.ts` (3 certificate data entries)
- [x] Create `frontend/src/mocks/index.ts` (re-exports)

## Step 5: Context Providers & Hooks
- [x] Create `frontend/src/context/AuthContext.tsx` (AuthProvider with mock login/logout/changePassword/switchRole)
- [x] Create `frontend/src/context/ToastContext.tsx` (ToastProvider with useReducer, success/error/warning, auto-dismiss)
- [x] Create `frontend/src/hooks/useAuth.ts` (useAuth hook wrapping AuthContext)

## Step 6: Shared Components & Layout
- [x] Create `frontend/src/shared/components/Sidebar.tsx` (role-filtered nav, user profile, logout)
- [x] Create `frontend/src/shared/components/SidebarOverlay.tsx` (mobile slide-in overlay with backdrop)
- [x] Create `frontend/src/shared/components/AuthRoute.tsx` (authentication + password change guard)
- [x] Create `frontend/src/shared/components/RoleBasedRoute.tsx` (role guard with Outlet)
- [x] Create `frontend/src/shared/components/PageLayout.tsx` (sidebar + hamburger + main content)
- [x] Create `frontend/src/shared/components/PageHeader.tsx` (title, breadcrumbs, actions)
- [x] Create `frontend/src/shared/components/LoadingSpinner.tsx`
- [x] Create `frontend/src/shared/components/ErrorBoundary.tsx` (global, full page reload)
- [x] Create `frontend/src/shared/components/ConfirmDialog.tsx` (modal with danger variant)
- [x] Create `frontend/src/shared/components/Pagination.tsx` (page numbers, size selector)
- [x] Create `frontend/src/shared/components/Toast.tsx` (individual toast component)
- [x] Create `frontend/src/shared/components/ToastContainer.tsx` (stacked toasts, top-right)
- [x] Create `frontend/src/shared/components/SafeHtml.tsx` (DOMPurify sanitization wrapper)
- [x] Create `frontend/src/shared/components/DevToolbar.tsx` (dev-only role switcher)

## Step 7: Auth Feature — Pages
- [x] Create `frontend/src/features/auth/pages/LoginPage.tsx` (centered card layout)
- [x] Create `frontend/src/features/auth/pages/ChangePasswordPage.tsx` (centered card layout)

## Step 8: Auth Feature — Components
- [x] Create `frontend/src/features/auth/components/LoginForm.tsx` (RHF + loginSchema, data-testid)
- [x] Create `frontend/src/features/auth/components/ChangePasswordForm.tsx` (RHF + changePasswordSchema, data-testid)

## Step 9: Ideas Feature — Pages
- [x] Create `frontend/src/features/ideas/pages/SubmitIdeaPage.tsx`
- [x] Create `frontend/src/features/ideas/pages/MyIdeasPage.tsx`
- [x] Create `frontend/src/features/ideas/pages/IdeaDetailPage.tsx` (SafeHtml, EvaluationSummary, CommentList, CommentForm)

## Step 10: Ideas Feature — Components
- [x] Create `frontend/src/features/ideas/components/IdeaForm.tsx` (RHF + Zod, React Quill, AttachmentUploader, data-testid)
- [x] Create `frontend/src/features/ideas/components/DraftList.tsx`
- [x] Create `frontend/src/features/ideas/components/IdeaCard.tsx` (status badge, action buttons, data-testid)
- [x] Create `frontend/src/features/ideas/components/AttachmentUploader.tsx` (drag-drop, file validation, data-testid)
- [x] Create `frontend/src/features/ideas/components/AttachmentViewer.tsx` (file list with icons)

## Step 11: Campaigns Feature — Pages
- [x] Create `frontend/src/features/campaigns/pages/CampaignListPage.tsx`
- [x] Create `frontend/src/features/campaigns/pages/CampaignDetailPage.tsx` (timeline, status badge, contextual actions)
- [x] Create `frontend/src/features/campaigns/pages/CreateCampaignPage.tsx` (admin only)

## Step 12: Campaigns Feature — Components
- [x] Create `frontend/src/features/campaigns/components/CampaignCard.tsx` (data-testid)
- [x] Create `frontend/src/features/campaigns/components/CampaignForm.tsx` (RHF + Zod, date pickers, category multi-select, data-testid)
- [x] Create `frontend/src/features/campaigns/components/CampaignStatusBadge.tsx`
- [x] Create `frontend/src/features/campaigns/components/CampaignTimeline.tsx`

## Step 13: Evaluation Feature — Pages
- [x] Create `frontend/src/features/evaluation/pages/EvaluationPoolPage.tsx` (category filter, evaluated badges)
- [x] Create `frontend/src/features/evaluation/pages/EvaluateIdeaPage.tsx` (idea detail + ScoringForm)

## Step 14: Evaluation Feature — Components
- [x] Create `frontend/src/features/evaluation/components/ScoringForm.tsx` (RHF + Zod, radio groups, data-testid)
- [x] Create `frontend/src/features/evaluation/components/ScoreBadge.tsx` (LOW/MEDIUM/HIGH colored)
- [x] Create `frontend/src/features/evaluation/components/EvaluationSummary.tsx` (averages, composite, bar indicators)

## Step 15: Dashboard Feature — Pages
- [x] Create `frontend/src/features/dashboard/pages/DashboardPage.tsx` (LiveIndicator, ScoreTable, tab nav)
- [x] Create `frontend/src/features/dashboard/pages/LeaderboardPage.tsx` (DimensionFilter, LeaderboardRow list)

## Step 16: Dashboard Feature — Components
- [x] Create `frontend/src/features/dashboard/components/ScoreTable.tsx` (sortable columns, score visibility, data-testid)
- [x] Create `frontend/src/features/dashboard/components/LeaderboardRow.tsx` (rank, top-3 highlight, data-testid)
- [x] Create `frontend/src/features/dashboard/components/DimensionFilter.tsx` (sort dropdown)
- [x] Create `frontend/src/features/dashboard/components/CompositeScoreChart.tsx` (Chart.js bar chart)
- [x] Create `frontend/src/features/dashboard/components/LiveIndicator.tsx` (green dot + timestamp)

## Step 17: Analytics Feature — Page
- [x] Create `frontend/src/features/analytics/pages/AnalyticsPage.tsx` (campaign selector, charts, breakdown table, export)

## Step 18: Analytics Feature — Components
- [x] Create `frontend/src/features/analytics/components/BarChart.tsx` (Chart.js horizontal bar)
- [x] Create `frontend/src/features/analytics/components/RadarChart.tsx` (Chart.js radar)
- [x] Create `frontend/src/features/analytics/components/EvaluatorBreakdownTable.tsx` (per-evaluator scores)
- [x] Create `frontend/src/features/analytics/components/ExportButton.tsx` (CSV export trigger, data-testid)

## Step 19: Recognition Feature — Page
- [x] Create `frontend/src/features/recognition/pages/RecognitionWallPage.tsx` (grouped by campaign)

## Step 20: Recognition Feature — Components
- [x] Create `frontend/src/features/recognition/components/RecognitionCard.tsx` (badge, info, certificate button, data-testid)
- [x] Create `frontend/src/features/recognition/components/BadgeIcon.tsx` (SVG metallic gradients)
- [x] Create `frontend/src/features/recognition/components/CertificatePreviewModal.tsx` (certificate layout, download button)

## Step 21: Comments Feature — Components
- [x] Create `frontend/src/features/comments/components/CommentList.tsx`
- [x] Create `frontend/src/features/comments/components/CommentForm.tsx` (RHF + Zod, char counter, data-testid)
- [x] Create `frontend/src/features/comments/components/CommentItem.tsx` (role badge, delete for admin, data-testid)

## Step 22: Admin Feature — Pages
- [x] Create `frontend/src/features/admin/pages/UserManagementPage.tsx` (UserTable, register button, pagination)
- [x] Create `frontend/src/features/admin/pages/CategoryManagementPage.tsx` (CategoryTable, create button, pagination)
- [x] Create `frontend/src/features/admin/pages/SettingsPage.tsx`

## Step 23: Admin Feature — Components (Users)
- [x] Create `frontend/src/features/admin/components/UserTable.tsx` (columns, role dropdown, deactivate, data-testid)
- [x] Create `frontend/src/features/admin/components/UserForm.tsx` (RHF + Zod, modal, data-testid)

## Step 24: Admin Feature — Components (Categories & Settings)
- [x] Create `frontend/src/features/admin/components/CategoryTable.tsx` (columns, edit/deactivate, data-testid)
- [x] Create `frontend/src/features/admin/components/CategoryForm.tsx` (RHF + Zod, modal, data-testid)
- [x] Create `frontend/src/features/admin/components/SettingsForm.tsx` (number inputs, save, data-testid)

## Step 25: App Root, Routing & Entry Point
- [x] Create `frontend/src/App.tsx` (BrowserRouter, ErrorBoundary, AuthProvider, ToastProvider, Routes, DevToolbar)
- [x] Create `frontend/src/main.tsx` (React.StrictMode, App render)
- [x] Create `frontend/public/favicon.ico` (placeholder)

## Step 26: Code Generation Summary
- [x] Create `aidlc-docs/construction/frontend-ui-design-layout/code/code-generation-summary.md`

---

## File Summary

### New Files (~85+)
| Category | Count | Key Files |
|---|---|---|
| Config | ~10 | vite.config.ts, tailwind.config.js, tsconfig.json, .eslintrc.cjs, .prettierrc, postcss.config.js, .env.example, index.html, index.css |
| Types | 2 | enums.ts, index.ts |
| Mock Data | 11 | users.ts, campaigns.ts, categories.ts, ideas.ts, evaluations.ts, comments.ts, dashboard.ts, analytics.ts, recognition.ts, certificates.ts, index.ts |
| Context + Hooks | 3 | AuthContext.tsx, ToastContext.tsx, useAuth.ts |
| Shared Components | 14 | Sidebar, SidebarOverlay, AuthRoute, RoleBasedRoute, PageLayout, PageHeader, LoadingSpinner, ErrorBoundary, ConfirmDialog, Pagination, Toast, ToastContainer, SafeHtml, DevToolbar |
| Auth Feature | 4 | LoginPage, ChangePasswordPage, LoginForm, ChangePasswordForm |
| Ideas Feature | 8 | SubmitIdeaPage, MyIdeasPage, IdeaDetailPage, IdeaForm, DraftList, IdeaCard, AttachmentUploader, AttachmentViewer |
| Campaigns Feature | 7 | CampaignListPage, CampaignDetailPage, CreateCampaignPage, CampaignCard, CampaignForm, CampaignStatusBadge, CampaignTimeline |
| Evaluation Feature | 5 | EvaluationPoolPage, EvaluateIdeaPage, ScoringForm, ScoreBadge, EvaluationSummary |
| Dashboard Feature | 7 | DashboardPage, LeaderboardPage, ScoreTable, LeaderboardRow, DimensionFilter, CompositeScoreChart, LiveIndicator |
| Analytics Feature | 5 | AnalyticsPage, BarChart, RadarChart, EvaluatorBreakdownTable, ExportButton |
| Recognition Feature | 4 | RecognitionWallPage, RecognitionCard, BadgeIcon, CertificatePreviewModal |
| Comments Feature | 3 | CommentList, CommentForm, CommentItem |
| Admin Feature | 8 | UserManagementPage, CategoryManagementPage, SettingsPage, UserTable, UserForm, CategoryTable, CategoryForm, SettingsForm |
| App Root | 3 | App.tsx, main.tsx, favicon.ico |
| Documentation | 1 | code-generation-summary.md |
