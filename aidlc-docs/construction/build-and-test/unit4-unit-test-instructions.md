# Unit Test Instructions — Unit 4: Frontend — UI Design and Layout

## Overview
Unit 4 does not include automated unit tests. Testing is deferred to Unit 5 (Frontend — Functionality and Integration), which will add Vitest + React Testing Library for component testing.

## Manual Testing in Unit 4

### Test via Dev Server
```bash
cd frontend
npm run dev
# Open http://localhost:3000 in browser
```

### Role-Based Testing via DevToolbar
The DevToolbar at the bottom of the screen allows instant role switching:
1. Log in with any mock user email (e.g., `carlos.admin@company.com`, `ana.panel@company.com`, `pedro.emp@company.com`)
2. Use the DevToolbar buttons to switch between Employee, Panel Member, and Admin roles
3. Verify navigation items change per role
4. Verify route protection redirects unauthorized access

### Manual Test Checklist

#### Authentication (US-01 to US-04)
- [ ] Login page renders at `/login`
- [ ] Login with `carlos.admin@company.com` → redirects to `/admin/users`
- [ ] Login with `maria.admin@company.com` → redirects to `/change-password` (requiresPasswordChange)
- [ ] Change password form validates: current required, new min 8 chars, confirm must match
- [ ] After password change → redirects to role default route
- [ ] Logout clears session → redirects to `/login`

#### Navigation & Role Access (US-04, US-07)
- [ ] Employee sees: Campaigns, Submit Idea, My Ideas, Dashboard, Leaderboard, Recognition Wall
- [ ] Panel Member sees: Campaigns, Evaluation Pool, Dashboard, Leaderboard, Recognition Wall
- [ ] Admin sees: all items including Analytics, User Management, Categories, Settings
- [ ] Unauthorized route access redirects to role default

#### Ideas (US-08 to US-10)
- [ ] Submit Idea page renders with form (title, React Quill editor, category dropdown, impact, approach)
- [ ] Form validation: title required (max 200), description required, category required, impact required
- [ ] Save Draft button works (partial validation)
- [ ] My Ideas page shows ideas for current user
- [ ] Idea detail page renders with SafeHtml description, attachments, comments

#### Campaigns (US-11 to US-13)
- [ ] Campaign list filters by role (Employee=ACTIVE only, Admin=all)
- [ ] Campaign detail shows timeline, status badge, categories
- [ ] Create Campaign form validates dates (chronological order)
- [ ] Campaign cards show status badge and remaining time for ACTIVE

#### Evaluation (US-14 to US-16)
- [ ] Evaluation pool shows SUBMITTED ideas in EVALUATION campaigns
- [ ] Category filter works
- [ ] Scoring form: 3 radio groups (Low/Medium/High), submit disabled until all selected
- [ ] After submission: shows EvaluationSummary

#### Dashboard & Leaderboard (US-19, US-20)
- [ ] Dashboard shows score table with sortable columns
- [ ] Score visibility: Employee sees "—" for non-CLOSED campaigns
- [ ] Leaderboard shows ranked ideas with top-3 colored borders
- [ ] Dimension filter changes sort order
- [ ] Live indicator shows green dot + timestamp

#### Analytics (US-21, US-22)
- [ ] Bar chart renders with Chart.js
- [ ] Radar chart renders with multi-idea comparison
- [ ] Evaluator breakdown table shows per-evaluator scores
- [ ] Export CSV button shows toast message

#### Recognition (US-23 to US-26)
- [ ] Recognition wall groups entries by campaign
- [ ] Badge icons show metallic gradient colors (gold/silver/bronze)
- [ ] Certificate preview modal opens with certificate layout
- [ ] Download PDF button shows toast message

#### Admin (US-27, US-28)
- [ ] User table shows all users with role dropdowns and deactivate buttons
- [ ] Register User modal validates name, email, role
- [ ] Category table shows active/inactive categories
- [ ] Settings form shows file upload limit, session timeout, health status

#### Comments (US-17, US-18)
- [ ] Comment list renders on idea detail page
- [ ] Comment form: textarea with character counter, submit disabled when empty
- [ ] Admin sees delete button on comments with confirmation dialog

#### Responsive Design
- [ ] Desktop (≥1024px): sidebar always visible
- [ ] Tablet/Mobile (<1024px): sidebar hidden, hamburger menu works
- [ ] Sidebar overlay slides in and closes on nav click or backdrop click

## Future Testing (Unit 5)
- Vitest + React Testing Library for component unit tests
- Mock Service Worker (MSW) for API mocking
- Cypress or Playwright for E2E tests
