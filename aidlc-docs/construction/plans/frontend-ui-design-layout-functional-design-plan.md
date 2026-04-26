# Functional Design Plan — Unit 4: Frontend — UI Design and Layout

## Unit Scope
- **Purpose**: Implement the complete frontend UI structure, pages, components, routing, and styling
- **React Features**: Auth, Ideas, Campaigns, Evaluation, Dashboard, Analytics, Recognition, Admin, Comments, Shared
- **Deliverables**: Fully navigable frontend with all pages, components, and layouts rendered using mock/static data
- **Dependencies**: None (references API contracts from Units 1–3 for type definitions, but no live API calls)

## Assigned Stories
All 28 stories have UI design work in this unit:
- US-01 to US-07: Auth & User Management UI
- US-08 to US-10: Idea Submission UI
- US-11 to US-13: Campaign Management UI
- US-14 to US-16: Evaluation UI
- US-17 to US-18: Comments UI
- US-19 to US-20: Dashboard & Leaderboard UI
- US-21 to US-22: Analytics UI
- US-23 to US-26: Recognition UI
- US-27 to US-28: Admin UI

## Execution Plan

- [x] Step 1: Define frontend project structure, tooling, and configuration decisions
- [x] Step 2: Define shared UI component library (LoadingSpinner, ErrorBoundary, ConfirmDialog, Pagination, Toast, etc.)
- [x] Step 3: Define layout components (Navbar, Sidebar, RoleBasedRoute, page layouts)
- [x] Step 4: Define routing structure and role-based access rules
- [x] Step 5: Define Auth feature pages and components (LoginPage, ChangePasswordPage, LoginForm, ChangePasswordForm)
- [x] Step 6: Define Ideas feature pages and components (SubmitIdeaPage, MyIdeasPage, IdeaDetailPage, IdeaForm, DraftList, IdeaCard, AttachmentUploader, AttachmentViewer)
- [x] Step 7: Define Campaigns feature pages and components (CampaignListPage, CampaignDetailPage, CreateCampaignPage, CampaignCard, CampaignForm, CampaignStatusBadge, CampaignTimeline)
- [x] Step 8: Define Evaluation feature pages and components (EvaluationPoolPage, EvaluateIdeaPage, ScoringForm, ScoreBadge, EvaluationSummary)
- [x] Step 9: Define Dashboard & Leaderboard feature pages and components (DashboardPage, LeaderboardPage, ScoreTable, LeaderboardRow, DimensionFilter, CompositeScoreChart)
- [x] Step 10: Define Analytics feature pages and components (AnalyticsPage, BarChart, RadarChart, EvaluatorBreakdownTable, ExportButton)
- [x] Step 11: Define Recognition feature pages and components (RecognitionWallPage, RecognitionCard, BadgeIcon, CertificateGenerator)
- [x] Step 12: Define Admin feature pages and components (UserManagementPage, CategoryManagementPage, SettingsPage, UserTable, UserForm, CategoryTable, CategoryForm, SettingsForm)
- [x] Step 13: Define Comments feature components (CommentList, CommentForm, CommentItem)
- [x] Step 14: Define mock data structures and static data for all views
- [x] Step 15: Define responsive design breakpoints and layout behavior (desktop, tablet, mobile)
- [x] Step 16: Generate functional design artifacts (domain-entities.md, business-rules.md, business-logic-model.md, frontend-components.md)

---

## Clarifying Questions

Please answer the following questions to help clarify the functional design for Unit 4.

## Question 1
What CSS/styling approach should the frontend use?

A) Tailwind CSS (utility-first, rapid prototyping, widely adopted)
B) CSS Modules (scoped CSS per component, no external dependency)
C) Styled Components / Emotion (CSS-in-JS, co-located styles)
D) Material UI (MUI) component library (pre-built components, Material Design)
E) Ant Design component library (enterprise-focused, rich component set)
F) Other (please describe after [Answer]: tag below)

[Answer]: A

## Question 2
What build tool / project scaffolding should be used for the React frontend?

A) Vite (fast HMR, modern defaults, recommended for new React projects)
B) Create React App (legacy, slower builds, but familiar)
C) Next.js (SSR/SSG capabilities, file-based routing)
D) Other (please describe after [Answer]: tag below)

[Answer]: A

## Question 3
For charting in the Analytics and Dashboard features (bar charts, radar charts, composite score visualizations), which library should be used?

A) Recharts (React-native, declarative, good for simple charts)
B) Chart.js with react-chartjs-2 (versatile, widely used)
C) Nivo (React-based, beautiful defaults, good accessibility)
D) D3.js (maximum flexibility, steeper learning curve)
E) Other (please describe after [Answer]: tag below)

[Answer]: B

## Question 4
What form management library should be used for the various forms (login, idea submission, campaign creation, evaluation scoring, user registration, etc.)?

A) React Hook Form (lightweight, performant, minimal re-renders)
B) Formik (mature, widely used, more verbose)
C) Native React state management (no library, useState/useReducer)
D) Other (please describe after [Answer]: tag below)

[Answer]: D React Hook Form and zod for schema validations

## Question 5
For the Navbar and Sidebar navigation, what layout pattern should be used?

A) Top navbar with collapsible left sidebar (sidebar shows feature navigation based on role)
B) Top navbar only (all navigation in top bar with dropdowns)
C) Left sidebar only (no top navbar, sidebar contains branding + navigation)
D) Top navbar with role-based tabs (no sidebar, horizontal tab navigation per feature area)
E) Other (please describe after [Answer]: tag below)

[Answer]: C

## Question 6
How should the responsive design handle the sidebar on mobile devices?

A) Hamburger menu that slides the sidebar in as an overlay
B) Bottom navigation bar replacing the sidebar on mobile
C) Collapsible sidebar that becomes icons-only on tablet and hidden on mobile (hamburger to toggle)
D) Other (please describe after [Answer]: tag below)

[Answer]: A

## Question 7
For the rich text editor in the idea description field (FR-02 requires "rich text"), which approach should be used?

A) TipTap (modern, extensible, ProseMirror-based)
B) React Quill (Quill.js wrapper, simple and popular)
C) Plain textarea with Markdown support (simpler, less visual)
D) Slate.js (highly customizable, more complex)
E) Other (please describe after [Answer]: tag below)

[Answer]: B

## Question 8
What color scheme / design theme should the portal use?

A) Professional blue theme (corporate, trustworthy — blues and grays)
B) Modern green/teal theme (innovation-focused, fresh — greens and teals)
C) Neutral dark mode (dark backgrounds, light text, modern feel)
D) Light mode with accent color customizable via CSS variables (flexible theming)
E) Other (please describe after [Answer]: tag below)

[Answer]: A

## Question 9
For the recognition badges (Gold, Silver, Bronze), what visual style should be used?

A) Icon badges with metallic gradient colors (gold/silver/bronze colored icons)
B) Simple colored circles/shields with rank numbers (1st, 2nd, 3rd)
C) Trophy/medal SVG icons with distinct colors
D) Ribbon-style badges with text labels
E) Other (please describe after [Answer]: tag below)

[Answer]: A

## Question 10
Should the frontend include a dark mode toggle, or ship with a single theme?

A) Single light theme only (simpler, faster to build)
B) Single dark theme only
C) Light theme with dark mode toggle (CSS variables for theming)
D) System preference detection with manual toggle override
E) Other (please describe after [Answer]: tag below)

[Answer]: A

## Question 11
For the Dashboard real-time updates (US-19, US-20), how should the UI indicate that data is being updated in real-time?

A) Subtle animation/highlight on changed values (flash effect on score changes)
B) "Live" indicator badge in the dashboard header with timestamp of last update
C) Both A and B (highlight changes + live indicator)
D) No special indicator (data just updates silently)
E) Other (please describe after [Answer]: tag below)

[Answer]: B

## Question 12
For the CertificateGenerator component (US-26, jsPDF), should the certificate preview be shown in-browser before download, or just trigger a direct download?

A) Show a preview modal with the certificate rendered, then a "Download PDF" button
B) Direct download without preview (generate and download immediately)
C) Both options — preview by default with a "Quick Download" shortcut
D) Other (please describe after [Answer]: tag below)

[Answer]: A
