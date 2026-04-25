# Functional Design Plan — Unit 3: Evaluation, Dashboard, Analytics, Recognition

## Unit Context
- **Unit**: Unit 3 — Evaluation, Dashboard, Analytics, Recognition
- **Modules**: EvaluationsModule, CommentsModule, DashboardModule, AnalyticsModule, RecognitionModule, NotificationsModule
- **Stories**: US-14 to US-26 (13 stories: 5 Must Have, 5 Should Have, 3 Could Have)
- **Dependencies**: Unit 0 (database), Unit 1 (auth guards, user context), Unit 2 (campaigns, ideas)

## Clarifying Questions

Please answer the following questions to help clarify the functional design for Unit 3.

## Question 1
How should the composite score be calculated from the three dimension averages (feasibility, impact, innovation)?

A) Simple average — equal weight: (avgFeasibility + avgImpact + avgInnovation) / 3
B) Weighted average — admin configures weights per campaign at creation time
C) Simple average now, but store individual averages so weights can be added later
X) Other (please describe after [Answer]: tag below)

[Answer]: A

## Question 2
When should employees see scores on the dashboard and leaderboard? (US-19 AC#4, US-20 AC#5 say "after campaign is Closed")

A) Employees see scores ONLY when campaign is in CLOSED phase — during EVALUATION phase they see idea titles/categories but no scores
B) Employees see scores during both EVALUATION and CLOSED phases (same as panel members)
C) Employees see partial scores (e.g., their own idea's scores) during EVALUATION, full leaderboard only when CLOSED
X) Other (please describe after [Answer]: tag below)

[Answer]:  A

## Question 3
How should WebSocket authentication work for real-time dashboard updates?

A) Require Bearer token in WebSocket handshake query parameter — validate session same as REST endpoints
B) No authentication on WebSocket — rely on REST endpoint auth for initial data, WebSocket only pushes updates
C) Require Bearer token in WebSocket handshake, but allow anonymous read-only connections for public dashboards
X) Other (please describe after [Answer]: tag below)

[Answer]: A

## Question 4
When should recognition (top 3 identification + badges + emails) be triggered?

A) Automatically when campaign transitions to CLOSED phase (inside the cron job from Unit 2)
B) Manually by admin via a dedicated "Finalize Recognition" endpoint after campaign closes
C) Automatically on CLOSED transition, but admin can re-trigger/override via endpoint
X) Other (please describe after [Answer]: tag below)

[Answer]: A

## Question 5
For AWS SES email notifications (US-25), what approach should be used for local development?

A) Use a mock/stub NotificationsService that logs emails to console instead of sending — no SES dependency locally
B) Use AWS SES in sandbox mode with verified email addresses for local testing
C) Use a local SMTP server (e.g., MailHog in Docker Compose) for local dev, SES for production
X) Other (please describe after [Answer]: tag below)

[Answer]: A

## Question 6
What data should the CSV export (US-22) include beyond the basic fields listed in the story?

A) Basic only — idea title, category, submitter, avg scores per dimension, composite score, evaluation count
B) Extended — basic + individual evaluator scores (one row per evaluation), comments count
C) Summary + detail sheets — one summary row per idea, plus a separate section with per-evaluator breakdown
X) Other (please describe after [Answer]: tag below)

[Answer]: A

## Question 7
Should the admin evaluator breakdown (US-15 AC#6 / EvaluationsController.getEvaluatorBreakdown) show evaluator names?

A) Yes — admin sees evaluator name, role, and individual scores for each idea
B) No — admin sees anonymized evaluator IDs with scores (preserves evaluator independence)
C) Configurable — admin can toggle between named and anonymous views
X) Other (please describe after [Answer]: tag below)

[Answer]: A

## Question 8
How should the DashboardGateway handle room-based subscriptions for campaign-specific updates?

A) Client joins a room per campaign (e.g., `campaign:{id}`) — server broadcasts only to that room
B) Single broadcast channel — client filters updates by campaignId on the frontend
C) Client subscribes to specific event types per campaign (e.g., `dashboard:campaign:{id}`, `leaderboard:campaign:{id}`)
X) Other (please describe after [Answer]: tag below)

[Answer]: A

---

## Execution Plan

### Phase 1: Domain Entities & DTOs
- [x] Define DTOs for EvaluationsModule (CreateEvaluationDto, EvaluationSummary, EvaluatorBreakdown)
- [x] Define DTOs for CommentsModule (CreateCommentDto)
- [x] Define DTOs for DashboardModule (DashboardData, LeaderboardEntry)
- [x] Define DTOs for AnalyticsModule (AnalyticsData)
- [x] Define DTOs for RecognitionModule (RecognitionEntry, CertificateData)
- [x] Define DTOs for NotificationsModule (email templates)

### Phase 2: Business Rules
- [x] Evaluation rules (one-per-evaluator, campaign phase validation, score visibility, score mapping)
- [x] Comment rules (creation, moderation, deletion logging)
- [x] Dashboard rules (role-based visibility, real-time update triggers, composite score calculation)
- [x] Leaderboard rules (sorting, tie-breaking, role-based access)
- [x] Analytics rules (admin-only access, export format, data aggregation)
- [x] Recognition rules (top-3 identification, badge assignment, tie-breaking, persistence)
- [x] Notification rules (email sending, failure logging, retry policy)

### Phase 3: Business Logic Models
- [x] Evaluation submission flow (validate campaign phase → check duplicate → map scores → persist → trigger dashboard update)
- [x] Comment CRUD flow (create → list → admin delete with logging)
- [x] Dashboard aggregation flow (query evaluations → calculate averages → composite score → role-based filtering)
- [x] Leaderboard calculation flow (aggregate → sort → highlight top 3)
- [x] Analytics generation flow (aggregate per campaign → format charts data → CSV export)
- [x] Recognition identification flow (campaign closes → calculate final scores → identify top 3 → assign badges → persist → trigger emails)
- [x] Certificate data flow (fetch recognition → format certificate fields)
- [x] WebSocket broadcast flow (evaluation submitted → recalculate dashboard → broadcast to room)
