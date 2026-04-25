# Domain Entities — Unit 3: Evaluation, Dashboard, Analytics, Recognition

## Schema Modifications

No new Prisma models are required — all models (Evaluation, Comment, Recognition) already exist from Unit 0. No schema changes needed for Unit 3.

### Existing Models Used by Unit 3

| Model | Created In | Used By (Unit 3) |
|---|---|---|
| Evaluation | Unit 0 | EvaluationsModule — score submission, aggregation |
| Comment | Unit 0 | CommentsModule — comment CRUD, moderation |
| Recognition | Unit 0 | RecognitionModule — top-3 identification, badges |
| Idea | Unit 0 | All modules — referenced for scores, comments, recognition |
| Campaign | Unit 0 | All modules — phase validation, campaign context |
| User | Unit 0 | All modules — evaluator identity, submitter identity |

---

## DTOs — EvaluationsModule

### CreateEvaluationDto
Input for submitting an evaluation:
- `ideaId: string` — required, must reference existing submitted idea
- `feasibility: ScoreValue` — required, enum: LOW | MEDIUM | HIGH
- `impact: ScoreValue` — required, enum: LOW | MEDIUM | HIGH
- `innovation: ScoreValue` — required, enum: LOW | MEDIUM | HIGH
- `comment?: string` — optional, max 2000 chars, free-text evaluation note

### EvaluationResponse
Single evaluation record returned after submission:
- `id: string`
- `ideaId: string`
- `evaluatorId: string`
- `feasibility: ScoreValue`
- `impact: ScoreValue`
- `innovation: ScoreValue`
- `feasibilityNumeric: number`
- `impactNumeric: number`
- `innovationNumeric: number`
- `comment: string | null`
- `createdAt: string` — ISO 8601

### EvaluationSummary
Aggregated scores for an idea:
- `ideaId: string`
- `ideaTitle: string`
- `evaluationCount: number`
- `avgFeasibility: number` — average numeric score (1-3), rounded to 2 decimals
- `avgImpact: number`
- `avgInnovation: number`
- `compositeScore: number` — (avgFeasibility + avgImpact + avgInnovation) / 3, rounded to 2 decimals
- `myEvaluation?: { feasibility: ScoreValue, impact: ScoreValue, innovation: ScoreValue }` — current user's scores (if they evaluated)

### EvaluatorBreakdown
Per-evaluator detail for admin view:
- `evaluatorId: string`
- `evaluatorName: string`
- `evaluatorRole: Role`
- `feasibility: ScoreValue`
- `impact: ScoreValue`
- `innovation: ScoreValue`
- `feasibilityNumeric: number`
- `impactNumeric: number`
- `innovationNumeric: number`
- `createdAt: string` — ISO 8601

---

## DTOs — CommentsModule

### CreateCommentDto
Input for creating a comment:
- `ideaId: string` — required, must reference existing submitted idea
- `content: string` — required, min 1 char, max 2000 chars, trimmed

### CommentResponse
Comment record:
- `id: string`
- `ideaId: string`
- `author: { id: string, name: string, role: Role }` — author summary
- `content: string`
- `createdAt: string` — ISO 8601

---

## DTOs — DashboardModule

### DashboardData
Campaign dashboard payload:
- `campaignId: string`
- `campaignName: string`
- `campaignPhase: CampaignPhase`
- `totalIdeas: number`
- `totalEvaluations: number`
- `ideas: DashboardIdeaEntry[]`

### DashboardIdeaEntry
Per-idea row in dashboard:
- `ideaId: string`
- `title: string`
- `category: string` — category name
- `submitterName: string`
- `evaluationCount: number`
- `avgFeasibility: number | null` — null if scores hidden for this user/phase
- `avgImpact: number | null`
- `avgInnovation: number | null`
- `compositeScore: number | null`

### LeaderboardEntry
Ranked idea in leaderboard:
- `rank: number`
- `ideaId: string`
- `title: string`
- `category: string`
- `submitterName: string`
- `evaluationCount: number`
- `avgFeasibility: number`
- `avgImpact: number`
- `avgInnovation: number`
- `compositeScore: number`
- `isTopThree: boolean`

### LeaderboardFilterDto
Query parameters for leaderboard:
- `sortBy?: string` — optional, one of: `composite` (default), `feasibility`, `impact`, `innovation`

---

## DTOs — AnalyticsModule

### AnalyticsData
Campaign analytics payload:
- `campaignId: string`
- `campaignName: string`
- `summary: { totalIdeas: number, totalEvaluations: number, avgCompositeScore: number, uniqueEvaluators: number }`
- `topIdeas: AnalyticsIdeaEntry[]` — all ideas ranked by composite score
- `dimensionDistribution: { feasibility: ScoreDistribution, impact: ScoreDistribution, innovation: ScoreDistribution }`

### AnalyticsIdeaEntry
Per-idea analytics row:
- `rank: number`
- `ideaId: string`
- `title: string`
- `category: string`
- `submitterName: string`
- `evaluationCount: number`
- `avgFeasibility: number`
- `avgImpact: number`
- `avgInnovation: number`
- `compositeScore: number`

### ScoreDistribution
Distribution of scores across a dimension:
- `low: number` — count of LOW scores
- `medium: number` — count of MEDIUM scores
- `high: number` — count of HIGH scores

---

## DTOs — RecognitionModule

### RecognitionEntry
Recognition record for display:
- `id: string`
- `ideaId: string`
- `ideaTitle: string`
- `campaignId: string`
- `campaignName: string`
- `submitterName: string`
- `badge: BadgeType` — GOLD | SILVER | BRONZE
- `compositeScore: number`
- `evaluationCount: number`
- `createdAt: string` — ISO 8601

### CertificateData
Data for client-side PDF certificate generation:
- `recipientName: string`
- `ideaTitle: string`
- `campaignName: string`
- `badge: BadgeType`
- `rank: number` — 1, 2, or 3
- `compositeScore: number`
- `awardDate: string` — ISO 8601 date of campaign closure
- `organizationName: string` — from env var or hardcoded

---

## DTOs — NotificationsModule

### RecognitionEmailData
Internal data structure for email composition (not an API DTO):
- `recipientEmail: string`
- `recipientName: string`
- `ideaTitle: string`
- `campaignName: string`
- `badge: BadgeType`
- `rank: number` — 1, 2, or 3

---

## Score Mapping Reference

| ScoreValue Enum | Numeric Value | Display Label |
|---|---|---|
| LOW | 1 | Low |
| MEDIUM | 2 | Medium |
| HIGH | 3 | High |

Composite score formula: `(avgFeasibility + avgImpact + avgInnovation) / 3`
- Range: 1.00 to 3.00
- Rounded to 2 decimal places
