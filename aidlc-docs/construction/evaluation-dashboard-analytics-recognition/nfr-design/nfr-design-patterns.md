# NFR Design Patterns — Unit 3: Evaluation, Dashboard, Analytics, Recognition

---

## Pattern 1: WebSocket Gateway with Role-Based Rooms

### Purpose
Real-time dashboard and leaderboard updates via Socket.IO with per-role data filtering using separate rooms.

### Design

#### Connection & Authentication
```
Client connects to namespace /dashboard with query param ?token=<bearer_token>

handleConnection(client: Socket):
  1. Extract token from client.handshake.query.token
  2. Call SessionValidationService.validateToken(token)
     - Returns { userId, userRole } or throws
  3. If invalid → client.disconnect(true) with error event
  4. Attach to socket: client.data = { userId, userRole }
  5. Log: { event: "WS_CONNECTED", userId, userRole }
```

#### Room Join with Role-Based Routing
```
@SubscribeMessage('joinCampaign')
handleJoinCampaign(client: Socket, payload: { campaignId: string }):
  1. Validate campaignId exists and is in EVALUATION or CLOSED phase
  2. Determine room name based on client.data.userRole:
     - ADMIN → join room `campaign:{campaignId}:admin`
     - PANEL_MEMBER → join room `campaign:{campaignId}:panel`
     - EMPLOYEE → join room `campaign:{campaignId}:employee`
  3. client.join(roomName)
  4. Log: { event: "WS_ROOM_JOINED", userId, campaignId, room: roomName }
```

#### Role-Based Broadcasting
```
broadcastDashboardUpdate(campaignId: string, fullData: DashboardData):
  1. Broadcast to `campaign:{campaignId}:admin` → fullData (all scores visible)
  2. Broadcast to `campaign:{campaignId}:panel` → fullData (all scores visible during EVALUATION+CLOSED)
  3. Broadcast to `campaign:{campaignId}:employee`:
     - If campaign.phase === CLOSED → fullData (scores visible)
     - If campaign.phase === EVALUATION → data with scores set to null
```

#### Disconnection
```
handleDisconnect(client: Socket):
  1. Socket.IO automatically removes client from all rooms
  2. Log: { event: "WS_DISCONNECTED", userId: client.data?.userId }
```

### Security
- Token validated on every connection (not just initial)
- Invalid/expired tokens → immediate disconnect
- CORS restricted to WS_CORS_ORIGIN env var
- No sensitive data in error events sent to client

---

## Pattern 2: Shared SessionValidationService

### Purpose
Reusable session validation logic shared between REST AuthGuard and WebSocket DashboardGateway, avoiding code duplication.

### Design
```
SessionValidationService (in AuthModule, exported):

  validateToken(token: string): Promise<{ userId: string, userRole: Role, sessionId: string }>
    1. Find session by token in DB
    2. Check session not expired (expiresAt > now)
    3. Find user by session.userId
    4. Check user.active === true
    5. If any check fails → throw UnauthorizedException
    6. Return { userId: user.id, userRole: user.role, sessionId: session.id }
```

### Integration Points
- **AuthGuard**: Refactored to call `SessionValidationService.validateToken(token)` instead of inline logic
- **DashboardGateway**: Calls `SessionValidationService.validateToken(token)` in `handleConnection`
- **AuthModule**: Exports `SessionValidationService` so DashboardModule can import it

### Refactoring Impact
- AuthGuard loses ~15 lines of inline session validation → replaced with single service call
- AuthGuard still handles: Bearer prefix extraction, password change check, attaching user to request
- SessionValidationService handles only: token → session → user → active check

---

## Pattern 3: Event-Driven Evaluation Broadcast

### Purpose
Decoupled communication between EvaluationsModule and DashboardModule using NestJS EventEmitter.

### Design
```
Event: 'evaluation.created'
Payload: { campaignId: string, ideaId: string }

Producer (EvaluationsService.create):
  1. Persist evaluation to DB
  2. this.eventEmitter.emit('evaluation.created', { campaignId, ideaId })
  3. Return EvaluationResponse immediately (non-blocking)

Consumer (DashboardEventHandler):
  @OnEvent('evaluation.created')
  async handleEvaluationCreated({ campaignId, ideaId }):
    1. Re-query DB for fresh dashboard data (full campaign aggregation)
    2. Re-query DB for fresh leaderboard data
    3. Call DashboardGateway.broadcastDashboardUpdate(campaignId, dashboardData)
    4. Call DashboardGateway.broadcastLeaderboardUpdate(campaignId, leaderboardData)
    5. Wrap in try/catch — log errors, never throw (broadcast failure must not affect anything)
```

### Error Isolation
- Event handler catches all errors internally
- Broadcast failure is logged at ERROR level but does not propagate
- Evaluation response is returned before broadcast completes

---

## Pattern 4: Event-Driven Recognition Trigger

### Purpose
Decoupled communication between CampaignsModule (Unit 2) and RecognitionModule (Unit 3) using NestJS EventEmitter.

### Design
```
Event: 'campaign.closed'
Payload: { campaignId: string }

Producer (CampaignsService.transitionPhase — existing cron):
  When transitioning to CLOSED:
    1. Update campaign phase to CLOSED
    2. Create CampaignPhaseHistory record
    3. this.eventEmitter.emit('campaign.closed', { campaignId })
    4. Log: { event: "CAMPAIGN_CLOSED", campaignId }

Consumer (RecognitionEventHandler in RecognitionModule):
  @OnEvent('campaign.closed')
  async handleCampaignClosed({ campaignId }):
    1. Call RecognitionService.identifyAndPersistRecognition(campaignId)
    2. Wrap in try/catch — log errors, never throw
    3. Recognition service internally triggers email notifications (fire-and-forget)
```

### Benefits
- CampaignsModule (Unit 2) does NOT import RecognitionModule (Unit 3)
- No circular dependency risk
- Recognition logic is fully encapsulated in RecognitionModule
- Cron job remains simple — just emits event after phase transition

---

## Pattern 5: Score Aggregation & Composite Calculation

### Purpose
On-the-fly score aggregation using Prisma aggregate queries with consistent composite score calculation and tie-breaking.

### Design

#### Single Idea Aggregation
```
getAggregatedScores(ideaId):
  const agg = await prisma.evaluation.aggregate({
    where: { ideaId },
    _avg: { feasibilityNumeric: true, impactNumeric: true, innovationNumeric: true },
    _count: { _all: true },
  });

  if (agg._count._all === 0) return null scores

  return {
    avgFeasibility: round(agg._avg.feasibilityNumeric, 2),
    avgImpact: round(agg._avg.impactNumeric, 2),
    avgInnovation: round(agg._avg.innovationNumeric, 2),
    compositeScore: round((avgF + avgI + avgN) / 3, 2),
    evaluationCount: agg._count._all,
  }
```

#### Campaign-Wide Aggregation (Dashboard/Leaderboard)
```
getCampaignScores(campaignId):
  // Step 1: Get all submitted ideas for campaign
  const ideas = await prisma.idea.findMany({
    where: { campaignId, status: 'SUBMITTED' },
    include: { category: true, submitter: true },
  });

  // Step 2: Get aggregated scores per idea
  const scores = await prisma.evaluation.groupBy({
    by: ['ideaId'],
    where: { idea: { campaignId, status: 'SUBMITTED' } },
    _avg: { feasibilityNumeric: true, impactNumeric: true, innovationNumeric: true },
    _count: { _all: true },
  });

  // Step 3: Merge ideas with scores, calculate composite
  // Step 4: Sort and rank (see tie-breaking below)
```

#### Tie-Breaking Algorithm
```
Sort order (applied consistently across leaderboard, analytics, recognition):
  1. Primary: selected score DESC (composite by default)
  2. Secondary: evaluationCount DESC (more evaluations = higher confidence)
  3. Tertiary: idea.createdAt ASC (earlier submission wins)
```

#### Rounding
- All averages rounded to 2 decimal places using `Math.round(value * 100) / 100`
- Composite score: `(avgF + avgI + avgN) / 3` then round to 2 decimals

---

## Pattern 6: CSV Export with UTF-8 BOM

### Purpose
In-memory CSV generation returned as StreamableFile for browser download.

### Design
```
generateCsvExport(campaignId):
  1. Fetch campaign (validate CLOSED phase)
  2. Fetch all ideas with aggregated scores (reuse campaign-wide aggregation)
  3. Sort by compositeScore DESC (same tie-breaking)
  4. Build CSV:
     const BOM = '\uFEFF';  // UTF-8 BOM for Excel
     const header = '"Idea Title","Category","Submitter","Avg Feasibility","Avg Impact","Avg Innovation","Composite Score","Evaluation Count"';
     const rows = ideas.map(i =>
       `"${escape(i.title)}","${escape(i.category)}","${escape(i.submitter)}",${i.avgF},${i.avgI},${i.avgN},${i.composite},${i.evalCount}`
     );
     const csv = BOM + header + '\n' + rows.join('\n');
  5. Return as Buffer → StreamableFile with headers:
     Content-Type: text/csv; charset=utf-8
     Content-Disposition: attachment; filename="{slug}-analytics-{YYYY-MM-DD}.csv"
```

#### CSV Value Escaping
```
escape(value: string): string
  - Replace " with "" (double-quote escaping per RFC 4180)
  - Value is already wrapped in double quotes in the template
```

---

## Pattern 7: Email Abstraction (Interface + Console Mock)

### Purpose
Pluggable email notification with interface-based abstraction for future SES swap.

### Design

#### Interface
```typescript
export interface INotificationsService {
  sendRecognitionEmail(data: RecognitionEmailData): Promise<void>;
  sendBulkRecognitionEmails(campaignId: string): Promise<void>;
}
```

#### Console Implementation (Current)
```typescript
@Injectable()
export class ConsoleNotificationsService implements INotificationsService {
  constructor(private readonly logger: PinoLogger) {}

  async sendRecognitionEmail(data: RecognitionEmailData): Promise<void> {
    this.logger.info({
      event: 'EMAIL_MOCK',
      to: data.recipientEmail,
      subject: `Congratulations! Your idea '${data.ideaTitle}' was recognized`,
      badge: data.badge,
      rank: data.rank,
      campaign: data.campaignName,
    }, 'Mock email sent (console provider)');
  }

  async sendBulkRecognitionEmails(campaignId: string): Promise<void> {
    // Fetch recognition records, loop, call sendRecognitionEmail each
    // Log summary: { event: 'RECOGNITION_EMAILS_SENT', campaignId, sent, failed }
  }
}
```

#### Module Registration
```typescript
@Module({
  providers: [
    {
      provide: 'INotificationsService',
      useClass: ConsoleNotificationsService,
    },
  ],
  exports: ['INotificationsService'],
})
export class NotificationsModule {}
```

#### Future SES Swap
```typescript
// When SES is needed, create SesNotificationsService implementing INotificationsService
// Change useClass in module provider — no other code changes needed
// Or use factory provider to select based on EMAIL_PROVIDER env var
```

---

## Pattern 8: Recognition Identification with Idempotency

### Purpose
Top-3 identification with badge assignment, idempotent execution, and fire-and-forget email notifications.

### Design
```
identifyAndPersistRecognition(campaignId):
  1. Idempotency check:
     const existing = await prisma.recognition.count({ where: { campaignId } });
     if (existing > 0) {
       logger.info({ event: 'RECOGNITION_SKIP', campaignId }, 'Already processed');
       return;
     }

  2. Fetch evaluated ideas with scores (reuse campaign-wide aggregation)
  3. Filter: only ideas with evaluationCount > 0
  4. If none → log info and return

  5. Sort with tie-breaking (Pattern 5)
  6. Take top 3 (or fewer)
  7. Assign badges: [GOLD, SILVER, BRONZE]

  8. Persist in transaction:
     await prisma.$transaction(
       top3.map((idea, i) =>
         prisma.recognition.create({
           data: {
             ideaId: idea.id,
             campaignId,
             userId: idea.submitterId,
             badge: badges[i],
             compositeScore: idea.compositeScore,
             evaluationCount: idea.evaluationCount,
           },
         })
       )
     );

  9. Fire-and-forget emails:
     notificationsService.sendBulkRecognitionEmails(campaignId)
       .catch(err => logger.error({ event: 'RECOGNITION_EMAIL_ERROR', campaignId, err }));
     // NOT awaited — recognition is already persisted

  10. Log: { event: 'RECOGNITION_CREATED', campaignId, count: top3.length }
```

---

## Pattern 9: Comment Moderation with Structured Audit

### Purpose
Admin-only comment deletion with structured logging for audit trail.

### Design
```
deleteComment(commentId, adminId):
  1. Fetch comment with content and author info
     - If not found → 404
  2. Log deletion at WARN level (security event):
     {
       event: 'COMMENT_DELETED',
       adminId,
       commentId,
       originalContent: comment.content,
       authorId: comment.authorId,
       ideaId: comment.ideaId,
       timestamp: new Date().toISOString(),
     }
  3. Hard-delete: await prisma.comment.delete({ where: { id: commentId } })
  4. Return 204 No Content
```

### Audit Trail
- Deletion logged before the actual delete (ensures log exists even if delete fails)
- WARN level ensures visibility in log aggregation
- Original content preserved in log for compliance review
- No soft-delete — comment is permanently removed from DB
