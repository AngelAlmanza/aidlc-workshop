# Business Rules — Unit 4: Frontend — UI Design and Layout

## Overview
Frontend-specific business rules governing UI behavior, visibility, validation, navigation, and role-based access. These rules apply to the presentation layer with mock data in Unit 4; API enforcement happens in Unit 5.

---

## 1. Role-Based Access Rules

### BR-FE-01: Role-Based Navigation Visibility
Each role sees only the sidebar navigation items relevant to their permissions:

| Nav Item | Employee | Panel Member | Admin |
|---|---|---|---|
| Active Campaigns | Yes | Yes | Yes |
| Submit Idea | Yes | No | No |
| My Ideas | Yes | No | No |
| Evaluation Pool | No | Yes | No |
| Dashboard | Yes | Yes | Yes |
| Leaderboard | Yes | Yes | Yes |
| Analytics | No | No | Yes |
| Recognition Wall | Yes | Yes | Yes |
| User Management | No | No | Yes |
| Category Management | No | No | Yes |
| Settings | No | No | Yes |

### BR-FE-02: Role-Based Route Protection
- Routes are protected by a `RoleBasedRoute` wrapper component
- If an unauthenticated user accesses a protected route, redirect to `/login`
- If an authenticated user accesses a route outside their role, redirect to their role-appropriate dashboard
- Role-appropriate default routes:
  - Employee → `/campaigns` (active campaigns list)
  - Panel Member → `/evaluation` (evaluation pool)
  - Admin → `/admin/users` (user management)

### BR-FE-03: Password Change Enforcement
- If `requiresPasswordChange` is true, ALL routes redirect to `/change-password`
- The change password page is the only accessible page until the password is changed
- Sidebar navigation is hidden during forced password change

---

## 2. Campaign Visibility Rules

### BR-FE-04: Campaign Phase Display
- Campaign list page shows campaigns filtered by phase
- Employees see only ACTIVE campaigns in the main campaign list
- Panel Members see ACTIVE and EVALUATION campaigns
- Admins see all campaigns (DRAFT, ACTIVE, EVALUATION, CLOSED)

### BR-FE-05: Campaign Status Badge Colors
| Phase | Badge Color | Tailwind Class |
|---|---|---|
| DRAFT | Gray | `bg-gray-100 text-gray-700` |
| ACTIVE | Green | `bg-green-100 text-green-700` |
| EVALUATION | Blue | `bg-blue-100 text-blue-700` |
| CLOSED | Red | `bg-red-100 text-red-700` |

### BR-FE-06: Campaign Timeline Display
- Campaign detail page shows a horizontal timeline with 4 phases
- Current phase is highlighted with the primary blue color
- Past phases show a checkmark icon
- Future phases are grayed out
- Each phase shows its scheduled date

---

## 3. Idea Submission Rules

### BR-FE-07: Idea Form Validation (Zod Schema)
| Field | Required | Validation |
|---|---|---|
| Title | Yes | Min 1 char, max 200 chars |
| Description | Yes | Non-empty rich text (min 1 char stripped of HTML) |
| Category | Yes | Must select from available categories |
| Campaign | Yes | Auto-populated from current campaign context |
| Expected Impact | Yes | Min 1 char, max 2000 chars |
| Implementation Approach | No | Max 2000 chars if provided |

### BR-FE-08: Idea Form Availability
- Submit Idea button is only visible during ACTIVE campaign phase
- If no campaigns are active, show "No active campaigns" message
- Draft save is available at any time during ACTIVE phase
- After submission, idea becomes read-only (no edit button shown)

### BR-FE-09: Draft Management
- Drafts appear in "My Ideas" with a DRAFT badge
- Drafts show "Resume Editing" and "Submit" action buttons
- Submitted ideas show no action buttons (immutable)
- Unsubmitted drafts after campaign phase ends show "Expired" badge

### BR-FE-10: File Attachment Rules
- Max 10 files per idea
- Max 10 MB per file
- Allowed types: PNG, JPG, GIF, PDF, DOCX, XLSX
- File type validation happens client-side before upload
- Show file type icon based on mimetype (image icon, document icon, spreadsheet icon)
- Show file size in human-readable format (KB, MB)

---

## 4. Evaluation Rules

### BR-FE-11: Evaluation Pool Display
- Panel Members see all submitted ideas in campaigns currently in EVALUATION phase
- Ideas already evaluated by the current panel member show "Evaluated" badge
- Ideas not yet evaluated show "Evaluate" action button
- Category filter dropdown allows filtering by category

### BR-FE-12: Scoring Form Rules
- Three scoring dimensions: Feasibility, Impact, Innovation
- Each dimension uses radio buttons: Low, Medium, High
- All three dimensions are required before submission
- Optional comment textarea (max 1000 chars)
- Submit button disabled until all three scores are selected
- After submission, show aggregated scores (EvaluationSummary)

### BR-FE-13: Score Visibility Rules
| User Role | Campaign Phase | Can See Scores? |
|---|---|---|
| Employee | ACTIVE | No |
| Employee | EVALUATION | No |
| Employee | CLOSED | Yes |
| Panel Member | EVALUATION | Yes (after own submission per idea) |
| Panel Member | CLOSED | Yes |
| Admin | EVALUATION | Yes |
| Admin | CLOSED | Yes |

---

## 5. Dashboard & Leaderboard Rules

### BR-FE-14: Dashboard Data Display
- Dashboard shows a table of all ideas in a campaign with scores
- Columns: Rank, Title, Category, Submitter, Feasibility Avg, Impact Avg, Innovation Avg, Composite Score, Evaluations
- Score columns show "—" when scores are not visible per BR-FE-13
- Real-time "Live" indicator badge shows in header when WebSocket is connected (Unit 5 wires this; Unit 4 shows static badge)

### BR-FE-15: Leaderboard Sorting
- Default sort: composite score descending
- User can sort by individual dimensions (feasibility, impact, innovation)
- Top 3 rows are visually highlighted with gold/silver/bronze left border
- Tie-breaking: more evaluations ranks higher (displayed as secondary sort indicator)

### BR-FE-16: Live Indicator
- Dashboard header shows a "Live" badge with a green dot and timestamp of last update
- Format: "Live • Last updated: HH:MM:SS"
- In Unit 4 (mock), show static timestamp; Unit 5 wires real WebSocket updates

---

## 6. Analytics Rules

### BR-FE-17: Analytics Access
- Analytics pages are accessible only to Admin role
- Analytics are available for campaigns in EVALUATION or CLOSED phase

### BR-FE-18: Chart Display Rules
- Bar chart: shows composite scores for top ideas (horizontal bars, sorted descending)
- Radar chart: multi-dimensional comparison of selected ideas (feasibility, impact, innovation axes)
- Evaluator breakdown table: shows per-evaluator scores for a selected idea (admin only)
- CSV export button triggers file download (Unit 5 wires API; Unit 4 shows button with mock behavior)

---

## 7. Recognition Rules

### BR-FE-19: Recognition Wall Display
- Shows recognized ideas grouped by campaign (most recent campaign first)
- Each entry shows: badge icon, idea title, submitter name, campaign name, composite score
- Badge icons use metallic gradient colors (gold=#FFD700, silver=#C0C0C0, bronze=#CD7F32)
- Clicking an entry navigates to the idea detail page

### BR-FE-20: Certificate Preview
- "Download Certificate" button appears on recognition entries for the idea submitter
- Clicking opens a modal with a rendered certificate preview
- Modal has "Download PDF" button to trigger jsPDF generation (Unit 5 wires jsPDF; Unit 4 shows static preview layout)
- Certificate layout: organization branding header, recipient name, idea title, rank, campaign name, date, decorative border

---

## 8. Admin Rules

### BR-FE-21: User Management Table
- Shows all users (active and deactivated)
- Columns: Name, Email, Role, Status, Actions
- Actions: Change Role (dropdown), Deactivate (button with confirmation dialog)
- Deactivated users show grayed-out row with "Deactivated" badge
- "Register User" button opens a form modal

### BR-FE-22: User Registration Form Validation (Zod Schema)
| Field | Required | Validation |
|---|---|---|
| Name | Yes | Min 2 chars, max 100 chars |
| Email | Yes | Valid email format |
| Role | Yes | Must be one of: EMPLOYEE, PANEL_MEMBER, ADMIN |

### BR-FE-23: Category Management
- Table shows all categories (active and deactivated)
- Columns: Name, Description, Status, Campaign (global or campaign-specific), Actions
- Actions: Edit (opens form modal), Deactivate (button with confirmation dialog)
- "Create Category" button opens a form modal
- Deactivated categories show "Inactive" badge

### BR-FE-24: Settings Page
- File upload size limit (number input, MB)
- Session timeout duration (number input, minutes)
- System health status display (read-only)
- Save button with confirmation

---

## 9. Comment Rules

### BR-FE-25: Comment Display
- Comments appear on idea detail page in chronological order (oldest first)
- Each comment shows: author name, role badge, timestamp, content
- Role badge colors: Employee=blue, Panel Member=green, Admin=red

### BR-FE-26: Comment Form
- Textarea with placeholder "Add a comment..."
- Submit button disabled when textarea is empty
- Max 2000 characters with character counter
- After submission, new comment appears at bottom of list

### BR-FE-27: Comment Moderation (Admin)
- Admin sees a "Delete" icon button on each comment
- Clicking triggers a ConfirmDialog: "Are you sure you want to delete this comment?"
- After confirmation, comment is removed from the list

---

## 10. Layout & Responsive Rules

### BR-FE-28: Sidebar Layout
- Left sidebar contains: organization logo/branding at top, navigation items, user profile section at bottom
- Sidebar width: 256px (desktop), icons-only not applicable (full sidebar or hidden)
- Active nav item highlighted with primary blue background
- Sidebar is always visible on desktop (≥1024px)

### BR-FE-29: Mobile Responsive Behavior
| Breakpoint | Sidebar Behavior | Content Area |
|---|---|---|
| ≥1024px (desktop) | Always visible, 256px width | Margin-left: 256px |
| 768px–1023px (tablet) | Hidden, hamburger toggle | Full width |
| <768px (mobile) | Hidden, hamburger toggle, overlay | Full width |

- Hamburger icon appears in top-left corner on tablet/mobile
- Sidebar slides in from left as overlay with backdrop
- Clicking backdrop or nav item closes sidebar

### BR-FE-30: Page Layout Structure
- All authenticated pages use a consistent layout: Sidebar + Main Content Area
- Main content area has: page header (title + breadcrumb), content body, optional footer
- Login and Change Password pages use a centered card layout (no sidebar)

---

## 11. Shared Component Rules

### BR-FE-31: Confirmation Dialog
- Used for destructive actions: deactivate user, delete comment, deactivate category
- Shows title, message, Cancel button, Confirm button (red for destructive)
- Modal overlay with backdrop click to cancel

### BR-FE-32: Toast Notifications
- Success: green background, auto-dismiss after 5 seconds
- Error: red background, manual dismiss required
- Warning: yellow background, auto-dismiss after 8 seconds
- Position: top-right corner, stacked vertically

### BR-FE-33: Pagination
- Used on: user list, idea list, campaign list
- Shows: page numbers, previous/next buttons, items per page selector (10, 25, 50)
- Current page highlighted with primary blue

### BR-FE-34: Loading States
- LoadingSpinner shown during data fetching (centered in content area)
- Skeleton loaders for tables and cards during initial page load
- Button loading state: spinner icon replaces button text, button disabled

### BR-FE-35: Error Boundary
- Catches unhandled React errors
- Shows friendly error message with "Try Again" button
- Logs error details to console (production: would send to monitoring)
