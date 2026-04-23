# Story-to-Unit Mapping — Ideation Portal

## Unit 0: Database Foundation
No user stories directly assigned. This is a foundational unit providing:
- Prisma schema, initial migration, Docker Compose, seed script, NestJS scaffolding

---

## Unit 1: Auth, Users, Admin

| Story | Title | Priority |
|---|---|---|
| US-01 | Admin Login | Must Have |
| US-02 | Register New User | Must Have |
| US-03 | First Login Password Change | Must Have |
| US-04 | User Login | Must Have |
| US-05 | Change Password | Should Have |
| US-06 | Deactivate User | Must Have |
| US-07 | Change User Role | Must Have |
| US-27 | Manage Idea Categories | Must Have |
| US-28 | Configure System Settings | Could Have |

**Total**: 9 stories (6 Must Have, 1 Should Have, 1 Could Have, 1 Must Have)

---

## Unit 2: Campaigns, Ideas, Categories

| Story | Title | Priority |
|---|---|---|
| US-08 | Submit an Idea | Must Have |
| US-09 | Save Idea as Draft | Must Have |
| US-10 | Attach Files to Idea | Should Have |
| US-11 | Create Campaign | Must Have |
| US-12 | Manage Campaign Lifecycle | Must Have |
| US-13 | View Active Campaigns | Must Have |

**Total**: 6 stories (5 Must Have, 1 Should Have)

---

## Unit 3: Evaluation, Dashboard, Analytics, Recognition

| Story | Title | Priority |
|---|---|---|
| US-14 | Self-Select Ideas to Evaluate | Must Have |
| US-15 | Score an Idea | Must Have |
| US-16 | View Aggregated Scores After Evaluation | Should Have |
| US-17 | Comment on an Idea | Should Have |
| US-18 | Moderate Comments | Should Have |
| US-19 | View Campaign Dashboard | Must Have |
| US-20 | View Leaderboard | Must Have |
| US-21 | View Campaign Analytics | Should Have |
| US-22 | Export Analytics Data | Could Have |
| US-23 | Identify Top 3 Ideas | Must Have |
| US-24 | Display Recognition Wall | Must Have |
| US-25 | Send Recognition Email Notification | Should Have |
| US-26 | Generate Recognition Certificate | Could Have |

**Total**: 13 stories (5 Must Have, 5 Should Have, 3 Could Have — note: US-26 certificate data endpoint is backend, client-side PDF generation is Unit 4)

---

## Unit 4: Frontend — UI Design and Layout

All 28 stories have UI design work in this unit. Pages, components, layouts, and routing are built with mock/static data.

| Story | Title | Priority |
|---|---|---|
| US-01 to US-07 | Auth & User Management UI | Must Have / Should Have |
| US-08 to US-10 | Idea Submission UI | Must Have / Should Have |
| US-11 to US-13 | Campaign Management UI | Must Have |
| US-14 to US-16 | Evaluation UI | Must Have / Should Have |
| US-17 to US-18 | Comments UI | Should Have |
| US-19 to US-20 | Dashboard & Leaderboard UI | Must Have |
| US-21 to US-22 | Analytics UI | Should Have / Could Have |
| US-23 to US-26 | Recognition UI | Must Have / Should Have / Could Have |
| US-27 to US-28 | Admin UI | Must Have / Could Have |

**Total**: 28 stories (UI design and layout)

---

## Unit 5: Frontend — Functionality and Integration

All 28 stories have functionality work in this unit. API integration, real-time updates, form logic, and client-side PDF generation.

| Story | Title | Priority |
|---|---|---|
| US-01 to US-07 | Auth & User Management — API wiring, session handling | Must Have / Should Have |
| US-08 to US-10 | Idea Submission — form validation, file upload, draft save | Must Have / Should Have |
| US-11 to US-13 | Campaign Management — CRUD integration, status display | Must Have |
| US-14 to US-16 | Evaluation — scoring submission, aggregated score fetch | Must Have / Should Have |
| US-17 to US-18 | Comments — create/list/delete integration | Should Have |
| US-19 to US-20 | Dashboard & Leaderboard — WebSocket real-time updates | Must Have |
| US-21 to US-22 | Analytics — chart data fetch, CSV export download | Should Have / Could Have |
| US-23 to US-26 | Recognition — wall data, email trigger, jsPDF certificate | Must Have / Should Have / Could Have |
| US-27 to US-28 | Admin — user/category management, settings integration | Must Have / Could Have |

**Total**: 28 stories (functionality and integration)

---

## Cross-Unit Stories

| Story | Primary Unit (Backend) | UI Unit | Integration Unit | Notes |
|---|---|---|---|---|
| US-12 | Unit 2 | Unit 4 | Unit 5 | Campaign lifecycle automation (backend cron) + status display (UI) + live status updates (integration) |
| US-19 | Unit 3 | Unit 4 | Unit 5 | WebSocket gateway (backend) + dashboard layout (UI) + real-time data binding (integration) |
| US-20 | Unit 3 | Unit 4 | Unit 5 | Leaderboard data (backend) + leaderboard layout (UI) + real-time updates (integration) |
| US-23 | Unit 3 | Unit 4 | Unit 5 | Top-3 identification (backend) + recognition display (UI) + data fetch (integration) |
| US-26 | Unit 3 | Unit 4 | Unit 5 | Certificate data endpoint (backend) + certificate layout (UI) + jsPDF generation (integration) |

---

## Coverage Verification

- **Total unique stories**: 28
- **Stories assigned to backend units (1–3)**: 28 (9 + 6 + 13)
- **Stories assigned to frontend UI unit (4)**: 28
- **Stories assigned to frontend integration unit (5)**: 28
- **Orphaned stories**: 0
- **Coverage**: 100%
