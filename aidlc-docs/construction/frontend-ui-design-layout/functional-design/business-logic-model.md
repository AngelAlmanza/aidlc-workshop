# Business Logic Model — Unit 4: Frontend — UI Design and Layout

## Overview
Frontend business logic flows for UI behavior, navigation, form handling, and data display. Unit 4 uses mock/static data; Unit 5 replaces mock data with real API calls.

---

## 1. Authentication Flow

### Login Flow
```
User navigates to /login
  → Render LoginForm (email + password fields)
  → User submits form
  → Zod validates: email (valid format), password (non-empty)
  → [Unit 4: mock] Set AuthContext with mock user
  → [Unit 5: API] POST /auth/login
  → IF requiresPasswordChange === true
    → Redirect to /change-password
  → ELSE
    → Redirect to role-appropriate dashboard (BR-FE-02)
  → IF login fails
    → Show error toast with message
```

### Password Change Flow
```
User on /change-password
  → Render ChangePasswordForm (current password, new password, confirm password)
  → Zod validates:
    - currentPassword: non-empty
    - newPassword: min 8 chars
    - confirmPassword: must match newPassword
  → [Unit 4: mock] Clear requiresPasswordChange flag
  → [Unit 5: API] POST /auth/change-password
  → Redirect to role-appropriate dashboard
```

### Logout Flow
```
User clicks logout in sidebar profile section
  → [Unit 4: mock] Clear AuthContext
  → [Unit 5: API] POST /auth/logout
  → Redirect to /login
```

---

## 2. Navigation & Routing Logic

### Route Resolution
```
App renders
  → Check AuthContext.isAuthenticated
  → IF not authenticated
    → Allow only: /login
    → Redirect all other routes to /login
  → IF authenticated AND requiresPasswordChange
    → Allow only: /change-password
    → Redirect all other routes to /change-password
  → IF authenticated AND !requiresPasswordChange
    → Check route against role permissions (BR-FE-02)
    → IF route allowed for role → render page
    → IF route not allowed → redirect to role default route
```

### Sidebar Navigation Rendering
```
Sidebar renders
  → Read user.role from AuthContext
  → Filter NAV_ITEMS by role (BR-FE-01)
  → Render filtered items with icons
  → Highlight active item based on current route path
  → Render user profile section at bottom (name, role badge, logout button)
```

### Mobile Sidebar Toggle
```
Screen width < 1024px
  → Hide sidebar, show hamburger icon
  → User clicks hamburger
    → Slide sidebar in from left as overlay
    → Show backdrop behind sidebar
  → User clicks nav item OR backdrop
    → Close sidebar overlay
```

---

## 3. Campaign Browsing Logic

### Campaign List Page
```
Page renders
  → [Unit 4: mock] Load mock campaigns array
  → Filter campaigns by user role (BR-FE-04):
    - Employee: show only ACTIVE
    - Panel Member: show ACTIVE + EVALUATION
    - Admin: show all phases
  → Render CampaignCard for each campaign:
    - Name, description (truncated), CampaignStatusBadge, date info
    - Click → navigate to /campaigns/:id
```

### Campaign Detail Page
```
Page renders with campaignId from URL params
  → [Unit 4: mock] Load mock campaign by ID
  → Render:
    - Campaign name, full description
    - CampaignTimeline (4-phase horizontal timeline, BR-FE-06)
    - CampaignStatusBadge
    - Category list
    - IF phase === ACTIVE AND role === EMPLOYEE
      → Show "Submit Idea" button → navigate to /ideas/submit?campaignId=X
    - IF phase === EVALUATION AND role === PANEL_MEMBER
      → Show "Evaluate Ideas" button → navigate to /evaluation?campaignId=X
    - IF phase === EVALUATION OR CLOSED
      → Show "View Dashboard" button → navigate to /dashboard/:campaignId
```

---

## 4. Idea Submission Logic

### Submit Idea Page
```
Page renders with campaignId from query params
  → [Unit 4: mock] Load mock categories for campaign
  → Render IdeaForm:
    - Title input (text, max 200)
    - Description (React Quill rich text editor)
    - Category dropdown (populated from categories)
    - Expected Impact textarea
    - Implementation Approach textarea (optional)
    - AttachmentUploader component
    - "Save Draft" button + "Submit" button
  → On "Save Draft":
    → Zod partial validation (campaignId required, rest optional)
    → [Unit 4: mock] Add to mock drafts
    → Show success toast "Draft saved"
  → On "Submit":
    → Zod full validation (BR-FE-07)
    → IF validation fails → show field errors
    → [Unit 4: mock] Add to mock submitted ideas
    → Show success toast "Idea submitted"
    → Navigate to /ideas/my
```

### My Ideas Page
```
Page renders
  → [Unit 4: mock] Load mock ideas for current user
  → Render IdeaCard for each idea:
    - Title, category, status badge (DRAFT/SUBMITTED)
    - IF status === DRAFT → "Resume Editing" + "Submit" buttons
    - IF status === SUBMITTED → no action buttons (read-only)
  → Click on card → navigate to /ideas/:id
```

### Idea Detail Page
```
Page renders with ideaId from URL params
  → [Unit 4: mock] Load mock idea detail
  → Render:
    - Title, description (rendered HTML), category, expected impact, implementation approach
    - AttachmentViewer (list of files with icons, names, sizes)
    - Submitter name, submission date
    - IF scores visible (BR-FE-13) → EvaluationSummary component
    - CommentList + CommentForm (BR-FE-25, BR-FE-26)
```

---

## 5. Evaluation Logic

### Evaluation Pool Page
```
Page renders
  → [Unit 4: mock] Load mock ideas in EVALUATION phase campaigns
  → Render idea list with:
    - Title, category, submission date
    - "Evaluated" badge if current user already evaluated
    - "Evaluate" button if not yet evaluated
    - Category filter dropdown
  → Click "Evaluate" → navigate to /evaluation/:ideaId
```

### Evaluate Idea Page
```
Page renders with ideaId from URL params
  → [Unit 4: mock] Load mock idea detail
  → Render:
    - Idea detail (read-only): title, description, category, impact, attachments
    - ScoringForm:
      - Feasibility: radio group (Low / Medium / High)
      - Impact: radio group (Low / Medium / High)
      - Innovation: radio group (Low / Medium / High)
      - Comment: optional textarea (max 1000 chars)
      - Submit button (disabled until all 3 scores selected)
  → On submit:
    → Zod validates all 3 scores required
    → [Unit 4: mock] Add evaluation to mock data
    → Show EvaluationSummary with aggregated scores
    → Show success toast "Evaluation submitted"
```

---

## 6. Dashboard & Leaderboard Logic

### Dashboard Page
```
Page renders with campaignId from URL params
  → [Unit 4: mock] Load mock dashboard data
  → Render:
    - Campaign name + phase badge
    - Live indicator badge (BR-FE-16): "Live • Last updated: HH:MM:SS"
    - ScoreTable (BR-FE-14):
      - Columns: Rank, Title, Category, Submitter, Feasibility, Impact, Innovation, Composite, Evaluations
      - Apply score visibility rules (BR-FE-13)
      - Sortable column headers
    - Tab to switch to Leaderboard view
```

### Leaderboard Page
```
Page renders with campaignId from URL params
  → [Unit 4: mock] Load mock leaderboard data
  → Render:
    - DimensionFilter: dropdown to sort by composite/feasibility/impact/innovation
    - LeaderboardRow for each entry:
      - Rank number, idea title, category, submitter, scores, evaluation count
      - Top 3 rows highlighted (BR-FE-15):
        - Rank 1: gold left border (#FFD700)
        - Rank 2: silver left border (#C0C0C0)
        - Rank 3: bronze left border (#CD7F32)
```

---

## 7. Analytics Logic

### Analytics Page (Admin Only)
```
Page renders with campaignId from URL params
  → [Unit 4: mock] Load mock analytics data
  → Render:
    - Campaign selector dropdown (EVALUATION + CLOSED campaigns)
    - Bar chart (Chart.js): top ideas by composite score
    - Radar chart (Chart.js): multi-dimensional comparison of selected ideas
      - User can select/deselect ideas to compare (checkboxes)
    - EvaluatorBreakdownTable: per-evaluator scores for selected idea
      - Idea selector dropdown to pick which idea to drill into
    - ExportButton: "Export CSV" button
      - [Unit 4: mock] Show button, click shows toast "Export feature available after API integration"
```

---

## 8. Recognition Logic

### Recognition Wall Page
```
Page renders
  → [Unit 4: mock] Load mock recognition entries
  → Group entries by campaign (most recent first)
  → For each campaign group:
    - Campaign name header with date
    - RecognitionCard for each top-3 entry:
      - BadgeIcon (metallic gradient: gold/silver/bronze)
      - Idea title, submitter name, composite score
      - Click → navigate to /ideas/:ideaId
      - IF current user is the submitter → "Download Certificate" button
  → Click "Download Certificate":
    → Open certificate preview modal (BR-FE-20)
    → Modal shows rendered certificate layout
    → "Download PDF" button [Unit 4: mock shows button, Unit 5 wires jsPDF]
```

---

## 9. Admin Logic

### User Management Page
```
Page renders
  → [Unit 4: mock] Load mock users list
  → Render UserTable (BR-FE-21):
    - Columns: Name, Email, Role, Status, Actions
    - Deactivated rows grayed out
    - Actions per row:
      - Change Role: dropdown (Employee/Panel Member/Admin)
        → On change: ConfirmDialog "Change role to X?"
        → [Unit 4: mock] Update mock data
      - Deactivate: button
        → ConfirmDialog "Deactivate this user?"
        → [Unit 4: mock] Set user.active = false
  → "Register User" button:
    → Open UserForm modal
    → Fields: Name, Email, Role dropdown
    → Zod validation (BR-FE-22)
    → [Unit 4: mock] Add to mock users
    → Close modal, show success toast
```

### Category Management Page
```
Page renders
  → [Unit 4: mock] Load mock categories
  → Render CategoryTable (BR-FE-23):
    - Columns: Name, Description, Status, Campaign, Actions
    - Actions: Edit, Deactivate
  → "Create Category" button → CategoryForm modal
  → Edit → CategoryForm modal pre-filled
  → Deactivate → ConfirmDialog
```

### Settings Page
```
Page renders
  → [Unit 4: mock] Load mock settings
  → Render SettingsForm (BR-FE-24):
    - File upload size limit (number input)
    - Session timeout (number input)
    - System health (read-only status display)
    - Save button → ConfirmDialog → success toast
```

---

## 10. Comments Logic

### Comment List + Form
```
Rendered within IdeaDetailPage
  → [Unit 4: mock] Load mock comments for idea
  → Render CommentList:
    - CommentItem for each comment (chronological, oldest first):
      - Author name, role badge (colored by role, BR-FE-25), timestamp
      - Comment content
      - IF user.role === ADMIN → Delete icon button
        → ConfirmDialog (BR-FE-27)
        → [Unit 4: mock] Remove from mock comments
  → Render CommentForm:
    - Textarea with character counter (max 2000)
    - Submit button (disabled when empty)
    → On submit: [Unit 4: mock] Add to mock comments, clear form
```

---

## 11. Mock Data Strategy

### Approach
- All pages render with static mock data defined in `frontend/src/mocks/` directory
- Mock data files export typed arrays matching domain entity interfaces
- Mock auth context provides a switchable user (Employee/Panel Member/Admin) for testing role-based views
- No API calls in Unit 4 — all data is imported directly from mock files

### Mock Data Files
| File | Contents |
|---|---|
| `users.ts` | 10 mock users (3 admins, 3 panel members, 4 employees) |
| `campaigns.ts` | 4 mock campaigns (1 per phase: DRAFT, ACTIVE, EVALUATION, CLOSED) |
| `categories.ts` | 6 mock categories (4 active, 2 deactivated) |
| `ideas.ts` | 12 mock ideas (mix of DRAFT and SUBMITTED across campaigns) |
| `evaluations.ts` | 20 mock evaluations across ideas |
| `comments.ts` | 15 mock comments across ideas |
| `dashboard.ts` | Pre-computed dashboard and leaderboard data |
| `analytics.ts` | Pre-computed analytics data |
| `recognition.ts` | 6 mock recognition entries (top 3 from 2 closed campaigns) |
| `certificates.ts` | 3 mock certificate data entries |
