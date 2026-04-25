# Business Rules — Unit 3: Evaluation, Dashboard, Analytics, Recognition

---

## 1. Evaluation Rules

### 1.1 Evaluation Submission
- BR-E01: Only users with role PANEL_MEMBER can submit evaluations
- BR-E02: Evaluations can only be submitted for ideas in campaigns with phase = EVALUATION
- BR-E03: Each panel member can evaluate a given idea exactly once (enforced by @@unique([ideaId, evaluatorId]))
- BR-E04: Attempting to evaluate the same idea twice returns 409 Conflict
- BR-E05: The idea must have status = SUBMITTED (drafts cannot be evaluated)
- BR-E06: All three dimensions (feasibility, impact, innovation) are required
- BR-E07: Each dimension accepts only ScoreValue enum values: LOW, MEDIUM, HIGH
- BR-E08: Numeric values are derived server-side from enum: LOW=1, MEDIUM=2, HIGH=3
- BR-E09: An optional comment (max 2000 chars) can be attached to the evaluation
- BR-E10: If a comment is provided with the evaluation, it is stored in the Evaluation record (not in the Comment table)
- BR-E11: The evaluator cannot evaluate their own ideas (submitterId !== evaluatorId)

### 1.2 Score Visibility
- BR-E12: Panel members cannot see other evaluators' individual scores before submitting their own evaluation for that idea
- BR-E13: After submitting, the panel member sees aggregated scores (averages) for that idea — not individual evaluator scores
- BR-E14: Admin can see per-evaluator breakdown (evaluator name, role, individual scores) via dedicated endpoint
- BR-E15: Employees cannot see any scores until the campaign is in CLOSED phase

### 1.3 Score Aggregation
- BR-E16: Average per dimension = SUM(numericValue) / COUNT(evaluations) for that idea, rounded to 2 decimals
- BR-E17: Composite score = (avgFeasibility + avgImpact + avgInnovation) / 3, rounded to 2 decimals
- BR-E18: Ideas with zero evaluations have null scores (not zero)

### 1.4 Idea Browsing for Evaluation
- BR-E19: Panel members can browse all SUBMITTED ideas within a campaign in EVALUATION phase
- BR-E20: Ideas already evaluated by the current panel member are marked with `evaluated: true`
- BR-E21: Panel members can filter ideas by categoryId via query parameter

---

## 2. Comment Rules

### 2.1 Comment Creation
- BR-C01: Any authenticated user (EMPLOYEE, PANEL_MEMBER, ADMIN) can create comments
- BR-C02: Comments can only be added to ideas with status = SUBMITTED
- BR-C03: Comment content is required, min 1 character after trimming, max 2000 characters
- BR-C04: Empty or whitespace-only comments are rejected with 400 Bad Request
- BR-C05: Comment stores authorId, ideaId, content, and createdAt

### 2.2 Comment Listing
- BR-C06: Comments for an idea are returned ordered by createdAt ASC (oldest first)
- BR-C07: Each comment includes author name and role badge
- BR-C08: Any authenticated user can view comments on submitted ideas

### 2.3 Comment Moderation (Admin)
- BR-C09: Only ADMIN can delete comments
- BR-C10: Deleted comments are hard-deleted from the database
- BR-C11: The deletion is logged via structured application logging: admin ID, comment ID, original content, timestamp
- BR-C12: Attempting to delete a non-existent comment returns 404 Not Found

---

## 3. Dashboard Rules

### 3.1 Campaign Dashboard
- BR-D01: Dashboard is accessible for campaigns in EVALUATION or CLOSED phase
- BR-D02: Dashboard shows all SUBMITTED ideas within the campaign
- BR-D03: Dashboard includes: total ideas count, total evaluations count, per-idea scores
- BR-D04: Role-based score visibility:
  - ADMIN and PANEL_MEMBER: see scores during EVALUATION and CLOSED phases
  - EMPLOYEE: see scores ONLY during CLOSED phase
  - During EVALUATION phase, employees see idea titles/categories but scores are null
- BR-D05: Dashboard data is fetched via REST endpoint for initial load
- BR-D06: Subsequent updates are pushed via WebSocket to subscribed clients

### 3.2 Real-Time Updates (WebSocket)
- BR-D07: WebSocket requires Bearer token in handshake query parameter (`?token=<bearer_token>`)
- BR-D08: Token is validated against Session table — same logic as REST AuthGuard
- BR-D09: Invalid or expired token results in WebSocket connection rejection
- BR-D10: Client joins a room named `campaign:{campaignId}` after connection
- BR-D11: When a new evaluation is submitted, the server recalculates dashboard data and broadcasts to the campaign room
- BR-D12: Broadcast payload includes updated DashboardData (respecting role-based visibility is handled client-side — server sends full data, frontend filters based on user role and campaign phase)
- BR-D13: WebSocket disconnection is handled gracefully — client is removed from room

### 3.3 Leaderboard
- BR-D14: Leaderboard ranks ideas by composite score in descending order
- BR-D15: Default sort is by composite score; can be sorted by individual dimension (feasibility, impact, innovation)
- BR-D16: Top 3 ideas are flagged with `isTopThree: true`
- BR-D17: Tie-breaking: ideas with more evaluations rank higher; if still tied, earlier submission (createdAt ASC) ranks higher
- BR-D18: Role-based access same as dashboard (BR-D04)
- BR-D19: Leaderboard is accessible for campaigns in EVALUATION phase (Panel Members, Admins) and CLOSED phase (all users)

---

## 4. Analytics Rules

### 4.1 Campaign Analytics
- BR-A01: Analytics are accessible only to ADMIN role
- BR-A02: Analytics are available for campaigns in EVALUATION or CLOSED phase
- BR-A03: Analytics include: summary stats, all ideas ranked by composite score, score distribution per dimension
- BR-A04: Score distribution counts how many LOW, MEDIUM, HIGH scores were given across all evaluations for each dimension
- BR-A05: Admin can drill down into individual idea scores via the evaluator breakdown endpoint (from EvaluationsModule)

### 4.2 CSV Export
- BR-A06: CSV export is available only for campaigns in CLOSED phase
- BR-A07: CSV export is admin-only
- BR-A08: CSV columns: Idea Title, Category, Submitter, Avg Feasibility, Avg Impact, Avg Innovation, Composite Score, Evaluation Count
- BR-A09: Ideas are ordered by composite score descending
- BR-A10: CSV is generated on-demand (not cached) and streamed as a file download
- BR-A11: Filename format: `{campaign-name}-analytics-{YYYY-MM-DD}.csv`
- BR-A12: CSV uses UTF-8 encoding with BOM for Excel compatibility

---

## 5. Recognition Rules

### 5.1 Top-3 Identification
- BR-R01: Recognition is triggered automatically when a campaign transitions to CLOSED phase (inside the existing cron job)
- BR-R02: The system calculates final composite scores for all ideas in the campaign
- BR-R03: Top 3 ideas are identified by highest composite score
- BR-R04: Tie-breaking: ideas with more evaluations rank higher; if still tied, earlier submission (createdAt ASC) ranks higher
- BR-R05: Badges assigned: rank 1 = GOLD, rank 2 = SILVER, rank 3 = BRONZE
- BR-R06: Recognition records are persisted in the Recognition table with: ideaId, campaignId, userId (submitter), badge, compositeScore, evaluationCount
- BR-R07: If a campaign has fewer than 3 evaluated ideas, only the available ideas receive badges (e.g., 2 ideas = GOLD + SILVER only)
- BR-R08: If a campaign has zero evaluated ideas, no recognition records are created
- BR-R09: Recognition is created once per campaign — the @@unique([campaignId, badge]) constraint prevents duplicates
- BR-R10: Recognition cannot be re-triggered for the same campaign (idempotent — skip if records already exist)

### 5.2 Recognition Wall
- BR-R11: Recognition wall displays top 3 ideas from each closed campaign
- BR-R12: Ordered by campaign (most recent closedDate first), then by badge (GOLD, SILVER, BRONZE)
- BR-R13: Each entry includes: idea title, submitter name, campaign name, badge, composite score
- BR-R14: Accessible to all authenticated users (EMPLOYEE, PANEL_MEMBER, ADMIN)
- BR-R15: Can be filtered by campaignId to show recognition for a specific campaign

### 5.3 Certificate Data
- BR-R16: Certificate data endpoint returns data for client-side PDF generation (jsPDF in Unit 5)
- BR-R17: Accessible to all authenticated users (the certificate is public recognition)
- BR-R18: Returns: recipient name, idea title, campaign name, badge, rank, composite score, award date, organization name
- BR-R19: Organization name is sourced from environment variable `ORGANIZATION_NAME` with default "Organization"
- BR-R20: If recognition ID does not exist, returns 404 Not Found

---

## 6. Notification Rules

### 6.1 Recognition Email
- BR-N01: When recognition records are created (campaign closes), the system sends congratulatory emails to each recognized submitter
- BR-N02: Email includes: congratulations message, idea title, ranking (1st/2nd/3rd), campaign name, badge type
- BR-N03: Emails are sent via AWS SES in production
- BR-N04: In local development, a mock NotificationsService logs email content to console (no SES dependency)
- BR-N05: The mock/real implementation is selected via environment variable `EMAIL_PROVIDER` (values: `ses` | `console`)
- BR-N06: Failed email deliveries are logged at ERROR level with: recipient email, error message, timestamp
- BR-N07: Email failures do NOT block or rollback recognition creation — recognition is persisted regardless
- BR-N08: No retry mechanism for failed emails in this version (log and move on)
- BR-N09: SES sender address is configured via environment variable `SES_SENDER_EMAIL`

---

## 7. Route Protection Matrix

| Endpoint | Method | Roles | Notes |
|---|---|---|---|
| `/evaluations` | POST | PANEL_MEMBER | Submit evaluation |
| `/evaluations/idea/:ideaId` | GET | EMPLOYEE, PANEL_MEMBER, ADMIN | Aggregated scores (role-based visibility) |
| `/evaluations/idea/:ideaId/breakdown` | GET | ADMIN | Per-evaluator detail |
| `/comments` | POST | EMPLOYEE, PANEL_MEMBER, ADMIN | Create comment |
| `/comments/idea/:ideaId` | GET | EMPLOYEE, PANEL_MEMBER, ADMIN | List comments |
| `/comments/:id` | DELETE | ADMIN | Moderate (delete) comment |
| `/dashboard/campaign/:campaignId` | GET | EMPLOYEE, PANEL_MEMBER, ADMIN | Campaign dashboard (role-based scores) |
| `/dashboard/leaderboard/:campaignId` | GET | EMPLOYEE, PANEL_MEMBER, ADMIN | Leaderboard (role-based access) |
| `/analytics/campaign/:campaignId` | GET | ADMIN | Campaign analytics |
| `/analytics/campaign/:campaignId/export` | GET | ADMIN | CSV export |
| `/recognition` | GET | EMPLOYEE, PANEL_MEMBER, ADMIN | Recognition wall |
| `/recognition/campaign/:campaignId` | GET | EMPLOYEE, PANEL_MEMBER, ADMIN | Campaign-specific recognition |
| `/recognition/:id/certificate-data` | GET | EMPLOYEE, PANEL_MEMBER, ADMIN | Certificate data |
| WebSocket `/dashboard` | — | EMPLOYEE, PANEL_MEMBER, ADMIN | Token in handshake query param |
