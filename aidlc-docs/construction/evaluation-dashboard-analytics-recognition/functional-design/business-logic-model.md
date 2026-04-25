# Business Logic Model — Unit 3: Evaluation, Dashboard, Analytics, Recognition

---

## 1. Evaluation Submission Flow

### submitEvaluation(createDto, evaluatorId)
```
1. Validate evaluator has role PANEL_MEMBER
2. Fetch idea by createDto.ideaId
   - If not found → 404 Not Found
   - If idea.status !== SUBMITTED → 400 "Only submitted ideas can be evaluated"
3. Fetch campaign by idea.campaignId
   - If campaign.phase !== EVALUATION → 400 "Campaign is not in evaluation phase"
4. Check idea.submitterId !== evaluatorId
   - If same → 403 "Cannot evaluate your own idea"
5. Check existing evaluation: findUnique({ ideaId, evaluatorId })
   - If exists → 409 "You have already evaluated this idea"
6. Map ScoreValue enums to numeric:
   - LOW → 1, MEDIUM → 2, HIGH → 3
7. Create Evaluation record:
   - ideaId, evaluatorId, feasibility, impact, innovation
   - feasibilityNumeric, impactNumeric, innovationNumeric
   - (optional comment stored in a separate field if provided)
8. Trigger WebSocket broadcast:
   - Recalculate dashboard data for campaign
   - Broadcast updated DashboardData to room `campaign:{campaignId}`
9. Return EvaluationResponse
```

### getAggregatedScores(ideaId, currentUserId, currentUserRole)
```
1. Fetch idea by ideaId (include campaign)
   - If not found → 404
2. Fetch campaign phase
3. Apply role-based visibility:
   - If role === EMPLOYEE and campaign.phase !== CLOSED → return scores as null
   - If role === PANEL_MEMBER or ADMIN → return scores
4. Aggregate evaluations for ideaId:
   - COUNT evaluations
   - AVG feasibilityNumeric, AVG impactNumeric, AVG innovationNumeric
   - compositeScore = (avgFeasibility + avgImpact + avgInnovation) / 3
   - Round all to 2 decimals
5. Check if currentUser has evaluated this idea:
   - If yes, include myEvaluation in response
6. Return EvaluationSummary
```

### getEvaluatorBreakdown(ideaId) — Admin only
```
1. Fetch all evaluations for ideaId, include evaluator (name, role)
   - If idea not found → 404
2. Map to EvaluatorBreakdown[] with evaluator name, role, scores
3. Return array ordered by createdAt ASC
```

---

## 2. Comment CRUD Flow

### createComment(createDto, userId)
```
1. Validate content: trim, check min 1 char, max 2000 chars
   - If empty after trim → 400 "Comment content cannot be empty"
2. Fetch idea by createDto.ideaId
   - If not found → 404
   - If idea.status !== SUBMITTED → 400 "Can only comment on submitted ideas"
3. Create Comment record: ideaId, authorId=userId, content (trimmed)
4. Return CommentResponse with author { id, name, role }
```

### listComments(ideaId)
```
1. Fetch idea by ideaId
   - If not found → 404
2. Fetch all comments for ideaId, include author (name, role)
3. Order by createdAt ASC
4. Return CommentResponse[]
```

### deleteComment(commentId, adminId) — Admin only
```
1. Fetch comment by commentId, include content and author info
   - If not found → 404
2. Log deletion event (structured pino log, WARN level):
   - { event: "COMMENT_DELETED", adminId, commentId, originalContent, authorId, ideaId, timestamp }
3. Hard-delete comment from database
4. Return 204 No Content
```

---

## 3. Dashboard Aggregation Flow

### getCampaignDashboard(campaignId, userRole)
```
1. Fetch campaign by campaignId
   - If not found → 404
   - If campaign.phase === DRAFT or campaign.phase === ACTIVE → 400 "Dashboard not available for this campaign phase"
2. Fetch all SUBMITTED ideas for campaign, include category, submitter
3. For each idea, aggregate evaluations:
   - COUNT, AVG feasibilityNumeric, AVG impactNumeric, AVG innovationNumeric
   - compositeScore = (avg_f + avg_i + avg_n) / 3
4. Apply role-based visibility:
   - If userRole === EMPLOYEE and campaign.phase !== CLOSED:
     - Set all score fields to null for each idea
   - Else: include scores
5. Calculate totals: totalIdeas, totalEvaluations
6. Return DashboardData
```

### getLeaderboard(campaignId, sortBy, userRole)
```
1. Fetch campaign by campaignId
   - If not found → 404
2. Apply role-based access:
   - EMPLOYEE: only if campaign.phase === CLOSED
   - PANEL_MEMBER, ADMIN: if campaign.phase === EVALUATION or CLOSED
   - Otherwise → 403 "Leaderboard not available"
3. Fetch all SUBMITTED ideas for campaign with aggregated scores
4. Sort by selected dimension:
   - "composite" (default): compositeScore DESC
   - "feasibility": avgFeasibility DESC
   - "impact": avgImpact DESC
   - "innovation": avgInnovation DESC
5. Apply tie-breaking:
   - Primary: selected score DESC
   - Secondary: evaluationCount DESC (more evaluations rank higher)
   - Tertiary: idea.createdAt ASC (earlier submission ranks higher)
6. Assign rank numbers (1-based)
7. Flag top 3 with isTopThree: true
8. Return LeaderboardEntry[]
```

---

## 4. WebSocket Broadcast Flow

### DashboardGateway Lifecycle
```
Connection:
1. Client connects to WebSocket namespace `/dashboard`
2. Extract token from handshake query: client.handshake.query.token
3. Validate token against Session table (same as AuthGuard):
   - Find session by token
   - Check session not expired
   - Check user is active
   - If invalid → disconnect client with error
4. Attach userId and userRole to socket data
5. Client emits `joinCampaign` event with { campaignId }
6. Server adds client to room `campaign:{campaignId}`
7. Log connection: { event: "WS_CONNECTED", userId, campaignId }

Disconnection:
1. Client disconnects (or connection drops)
2. Socket.IO automatically removes client from all rooms
3. Log disconnection: { event: "WS_DISCONNECTED", userId }

Broadcasting (triggered by EvaluationsService after new evaluation):
1. EvaluationsService calls DashboardService.recalculateDashboard(campaignId)
2. DashboardService returns updated DashboardData
3. DashboardGateway emits `dashboardUpdate` event to room `campaign:{campaignId}`
4. DashboardGateway emits `leaderboardUpdate` event to room `campaign:{campaignId}`
5. Payload includes full data — client-side filters based on user role and campaign phase
```

---

## 5. Analytics Generation Flow

### getCampaignAnalytics(campaignId) — Admin only
```
1. Fetch campaign by campaignId
   - If not found → 404
   - If campaign.phase === DRAFT or campaign.phase === ACTIVE → 400 "Analytics not available"
2. Fetch all SUBMITTED ideas for campaign with aggregated scores
3. Calculate summary:
   - totalIdeas, totalEvaluations, avgCompositeScore (across all ideas)
   - uniqueEvaluators: COUNT DISTINCT evaluatorId
4. Rank ideas by compositeScore DESC (same tie-breaking as leaderboard)
5. Calculate dimension distribution:
   - For each dimension (feasibility, impact, innovation):
     - Count all individual evaluation scores: how many LOW, MEDIUM, HIGH
6. Return AnalyticsData
```

### generateCsvExport(campaignId) — Admin only
```
1. Fetch campaign by campaignId
   - If not found → 404
   - If campaign.phase !== CLOSED → 400 "Export only available for closed campaigns"
2. Fetch all SUBMITTED ideas with aggregated scores
3. Sort by compositeScore DESC (same tie-breaking)
4. Build CSV content:
   - Header: "Idea Title","Category","Submitter","Avg Feasibility","Avg Impact","Avg Innovation","Composite Score","Evaluation Count"
   - One row per idea
   - UTF-8 with BOM (0xEF, 0xBB, 0xBF) for Excel compatibility
5. Return as StreamableFile with headers:
   - Content-Type: text/csv; charset=utf-8
   - Content-Disposition: attachment; filename="{campaign-name}-analytics-{YYYY-MM-DD}.csv"
```

---

## 6. Recognition Identification Flow

### identifyAndPersistRecognition(campaignId) — Called by cron on CLOSED transition
```
1. Check if recognition already exists for this campaign:
   - SELECT COUNT(*) FROM Recognition WHERE campaignId = :campaignId
   - If count > 0 → skip (idempotent, already processed)
2. Fetch all SUBMITTED ideas for campaign with aggregated scores
3. Filter out ideas with zero evaluations
4. If no evaluated ideas → log "No evaluated ideas for campaign {id}" and return
5. Sort by compositeScore DESC with tie-breaking:
   - Primary: compositeScore DESC
   - Secondary: evaluationCount DESC
   - Tertiary: idea.createdAt ASC
6. Take top 3 (or fewer if less than 3 evaluated ideas)
7. Assign badges:
   - Rank 1 → GOLD
   - Rank 2 → SILVER
   - Rank 3 → BRONZE
8. Create Recognition records in a transaction:
   - For each: ideaId, campaignId, userId (idea.submitterId), badge, compositeScore, evaluationCount
9. Trigger email notifications (fire-and-forget):
   - Call NotificationsService.sendBulkRecognitionEmails(campaignId)
   - Do NOT await — email failures must not block recognition persistence
10. Log: { event: "RECOGNITION_CREATED", campaignId, recognitions: [{ ideaId, badge, score }] }
```

### Integration with Campaign Cron (Unit 2)
```
In CampaignsService.checkAndTransitionCampaigns():
  ...existing transition logic...
  If transitioning to CLOSED:
    1. Update campaign phase to CLOSED
    2. Create CampaignPhaseHistory record
    3. Call RecognitionService.identifyAndPersistRecognition(campaignId)
    4. (Recognition service handles email notifications internally)
```

---

## 7. Recognition Wall & Certificate Flow

### getRecognitionWall()
```
1. Fetch all Recognition records, include idea (title), campaign (name, closedDate), user (name)
2. Order by campaign.closedDate DESC, then badge order (GOLD, SILVER, BRONZE)
3. Map to RecognitionEntry[]
4. Return array
```

### getCampaignRecognition(campaignId)
```
1. Fetch campaign by campaignId
   - If not found → 404
2. Fetch Recognition records for campaignId, include idea, campaign, user
3. Order by badge (GOLD, SILVER, BRONZE)
4. Return RecognitionEntry[]
```

### getCertificateData(recognitionId)
```
1. Fetch Recognition by id, include idea, campaign, user
   - If not found → 404
2. Determine rank from badge: GOLD=1, SILVER=2, BRONZE=3
3. Get organization name from env var ORGANIZATION_NAME (default: "Organization")
4. Return CertificateData:
   - recipientName: user.name
   - ideaTitle: idea.title
   - campaignName: campaign.name
   - badge, rank, compositeScore
   - awardDate: campaign.closedDate (ISO 8601)
   - organizationName
```

---

## 8. Notification Flow

### sendBulkRecognitionEmails(campaignId)
```
1. Fetch Recognition records for campaignId, include user (email, name), idea (title), campaign (name)
2. For each recognition:
   a. Compose email data: RecognitionEmailData
   b. Call sendRecognitionEmail(emailData)
3. Log summary: { event: "RECOGNITION_EMAILS_SENT", campaignId, sent: N, failed: M }
```

### sendRecognitionEmail(emailData) — Mock implementation for local dev
```
If EMAIL_PROVIDER === "console" (default for local dev):
  1. Log to console at INFO level:
     { event: "EMAIL_MOCK", to: recipientEmail, subject: "...", body: "..." }
  2. Return success

If EMAIL_PROVIDER === "ses" (production):
  1. Build SES SendEmailCommand:
     - From: SES_SENDER_EMAIL env var
     - To: recipientEmail
     - Subject: "Congratulations! Your idea '{ideaTitle}' was recognized"
     - Body: HTML template with congratulations, idea title, rank, campaign name, badge
  2. Send via AWS SES client
  3. If error:
     - Log at ERROR level: { event: "EMAIL_FAILED", to: recipientEmail, error: message }
     - Do NOT throw — caller continues
```

---

## 9. New Environment Variables

| Variable | Default | Description |
|---|---|---|
| `EMAIL_PROVIDER` | `console` | Email provider: `console` (mock) or `ses` (AWS SES) |
| `SES_SENDER_EMAIL` | — | AWS SES verified sender email (required if EMAIL_PROVIDER=ses) |
| `SES_REGION` | `us-east-1` | AWS region for SES |
| `ORGANIZATION_NAME` | `Organization` | Organization name for certificates |
| `WS_CORS_ORIGIN` | `http://localhost:3001` | Allowed CORS origin for WebSocket connections |

---

## 10. Prisma Schema Changes

No new models required. One optional addition to the Evaluation model:

### Evaluation.comment field
Add an optional `comment` field to the existing Evaluation model to support the optional evaluation comment (BR-E09, BR-E10):

```prisma
model Evaluation {
  // ...existing fields...
  comment  String?   // Optional evaluation comment, max 2000 chars
}
```

This is the only schema change for Unit 3.
