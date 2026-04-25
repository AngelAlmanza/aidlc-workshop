# Deployment Architecture — Unit 3: Evaluation, Dashboard, Analytics, Recognition

---

## 1. Local Development Architecture

```
+--------------------------------------------------+
|                  Developer Machine                |
|                                                   |
|  +--------------------------------------------+  |
|  |          NestJS Application (Port 3000)     |  |
|  |                                             |  |
|  |  REST API Endpoints (14 new, 41 total)      |  |
|  |  WebSocket Server (Socket.IO, /dashboard)   |  |
|  |  EventEmitter (in-process event bus)        |  |
|  |  Cron Jobs (@nestjs/schedule)               |  |
|  |                                             |  |
|  |  Modules:                                   |  |
|  |    Auth, Users, Categories (Unit 1)         |  |
|  |    Campaigns, Ideas, FileStorage (Unit 2)   |  |
|  |    Evaluations, Comments (Unit 3 - NEW)     |  |
|  |    Dashboard, Analytics (Unit 3 - NEW)      |  |
|  |    Recognition, Notifications (Unit 3 - NEW)|  |
|  +--------------------------------------------+  |
|         |              |              |           |
|         | Prisma       | EventEmitter | Socket.IO |
|         |              |              |           |
|  +------v------+  +---v---+  +-------v--------+  |
|  | PostgreSQL   |  | Cron  |  | WS Clients     |  |
|  | (Docker)     |  | Jobs  |  | (Browser)      |  |
|  | Port 5432    |  +-------+  +----------------+  |
|  +--------------+                                  |
|                                                   |
|  +--------------------------------------------+  |
|  |  uploads/ (local file storage, Unit 2)      |  |
|  +--------------------------------------------+  |
+--------------------------------------------------+
```

---

## 2. Request Flow — Evaluation Submission with Real-Time Broadcast

```
Browser (Panel Member)
  |
  | POST /evaluations { ideaId, feasibility, impact, innovation }
  | Authorization: Bearer <token>
  v
ThrottlerGuard (rate limit)
  |
  v
AuthGuard (SessionValidationService.validateToken)
  |
  v
RolesGuard (PANEL_MEMBER required)
  |
  v
EvaluationsController.submitEvaluation()
  |
  v
EvaluationsService.create()
  |-- Validate: idea exists, SUBMITTED, campaign in EVALUATION, not own idea, not duplicate
  |-- Map scores: LOW=1, MEDIUM=2, HIGH=3
  |-- Persist: prisma.evaluation.create()
  |-- Emit: eventEmitter.emit('evaluation.created', { campaignId, ideaId })
  |-- Return: EvaluationResponse
  |
  v
DashboardEventHandler.onEvaluationCreated()  (async, non-blocking)
  |-- Re-query: DashboardService.getCampaignDashboard(campaignId)
  |-- Re-query: DashboardService.getLeaderboard(campaignId)
  |-- Broadcast to room campaign:{id}:admin → full data
  |-- Broadcast to room campaign:{id}:panel → full data
  |-- Broadcast to room campaign:{id}:employee → scores null if EVALUATION phase
  v
WebSocket Clients receive dashboardUpdate + leaderboardUpdate events
```

---

## 3. Request Flow — Campaign Close with Recognition

```
Cron Job (every 5 minutes)
  |
  v
CampaignsService.checkAndTransitionCampaigns()
  |-- Query: campaigns where closedDate <= now AND phase !== CLOSED
  |-- For each matching campaign:
  |     |-- Update phase to CLOSED
  |     |-- Create CampaignPhaseHistory record
  |     |-- Emit: eventEmitter.emit('campaign.closed', { campaignId })
  |
  v
RecognitionEventHandler.onCampaignClosed()  (async)
  |-- RecognitionService.identifyAndPersistRecognition(campaignId)
  |     |-- Idempotency check (skip if recognition exists)
  |     |-- Aggregate scores, sort, take top 3
  |     |-- Persist Recognition records (transaction)
  |     |-- Fire-and-forget: NotificationsService.sendBulkRecognitionEmails()
  |
  v
ConsoleNotificationsService.sendBulkRecognitionEmails()
  |-- For each recognized submitter:
  |     |-- Log email content at INFO level (console mock)
  |-- Log summary: { sent: N, failed: 0 }
```

---

## 4. WebSocket Connection Flow

```
Browser
  |
  | Connect to ws://localhost:3000/dashboard?token=<bearer_token>
  v
DashboardGateway.handleConnection(client)
  |-- Extract token from client.handshake.query.token
  |-- SessionValidationService.validateToken(token)
  |     |-- If invalid → client.disconnect(true) + error event
  |-- Attach { userId, userRole } to client.data
  |-- Log: WS_CONNECTED
  |
  | Client emits 'joinCampaign' { campaignId }
  v
DashboardGateway.handleJoinCampaign(client, { campaignId })
  |-- Validate campaign exists and phase is EVALUATION or CLOSED
  |-- Determine room: campaign:{id}:{role}
  |-- client.join(room)
  |-- Log: WS_ROOM_JOINED
  |
  | ... receives dashboardUpdate / leaderboardUpdate events ...
  |
  | Client disconnects
  v
DashboardGateway.handleDisconnect(client)
  |-- Socket.IO auto-removes from rooms
  |-- Log: WS_DISCONNECTED
```

---

## 5. API Endpoint Map (Unit 3 Additions)

### Evaluations (3 endpoints)
| Method | Path | Roles | Description |
|---|---|---|---|
| POST | /evaluations | PANEL_MEMBER | Submit evaluation |
| GET | /evaluations/idea/:ideaId | ALL | Aggregated scores (role-filtered) |
| GET | /evaluations/idea/:ideaId/breakdown | ADMIN | Per-evaluator detail |

### Comments (3 endpoints)
| Method | Path | Roles | Description |
|---|---|---|---|
| POST | /comments | ALL | Create comment |
| GET | /comments/idea/:ideaId | ALL | List comments for idea |
| DELETE | /comments/:id | ADMIN | Delete comment (moderation) |

### Dashboard (2 endpoints + WebSocket)
| Method | Path | Roles | Description |
|---|---|---|---|
| GET | /dashboard/campaign/:campaignId | ALL | Campaign dashboard |
| GET | /dashboard/leaderboard/:campaignId | ALL | Leaderboard (sortable) |
| WS | /dashboard (namespace) | ALL | Real-time updates |

### Analytics (2 endpoints)
| Method | Path | Roles | Description |
|---|---|---|---|
| GET | /analytics/campaign/:campaignId | ADMIN | Campaign analytics |
| GET | /analytics/campaign/:campaignId/export | ADMIN | CSV export |

### Recognition (3 endpoints)
| Method | Path | Roles | Description |
|---|---|---|---|
| GET | /recognition | ALL | Recognition wall |
| GET | /recognition/campaign/:campaignId | ALL | Campaign recognition |
| GET | /recognition/:id/certificate-data | ALL | Certificate data |

### Cumulative Endpoint Count
| Unit | REST Endpoints | WebSocket | Total |
|---|---|---|---|
| Unit 0 | 1 (health) | — | 1 |
| Unit 1 | 13 (auth, users, categories) | — | 14 |
| Unit 2 | 13 (campaigns, ideas, files) | — | 27 |
| Unit 3 | 13 (evaluations, comments, dashboard, analytics, recognition) | 1 namespace | 41 |

---

## 6. WebSocket Event Map

### Client → Server Events
| Event | Payload | Description |
|---|---|---|
| `joinCampaign` | `{ campaignId: string }` | Join campaign room for updates |

### Server → Client Events
| Event | Payload | Description |
|---|---|---|
| `dashboardUpdate` | `DashboardData` | Updated dashboard data |
| `leaderboardUpdate` | `LeaderboardEntry[]` | Updated leaderboard data |
| `error` | `{ message: string }` | Connection/auth error |

### Room Convention
| Room Name | Subscribers | Data Filtering |
|---|---|---|
| `campaign:{id}:admin` | Admin users | Full scores always |
| `campaign:{id}:panel` | Panel members | Full scores during EVALUATION + CLOSED |
| `campaign:{id}:employee` | Employees | Scores only during CLOSED, null during EVALUATION |

---

## 7. Database Schema State (After Unit 3)

| Model | Created | Modified |
|---|---|---|
| User | Unit 0 | — |
| Session | Unit 0 | — |
| Campaign | Unit 0 | Unit 2 (maxIdeasPerEmployee) |
| CampaignPhaseHistory | Unit 0 | — |
| Category | Unit 0 | Unit 1 (campaignId) |
| LoginAttempt | Unit 1 | — |
| Idea | Unit 0 | — |
| File | Unit 0 | — |
| Evaluation | Unit 0 | Unit 3 (comment) |
| Comment | Unit 0 | — |
| Recognition | Unit 0 | — |

**Total**: 11 models, 5 enums (unchanged count, 1 field added)

---

## 8. Deferred Production Architecture Sketch

```
Future production (when compute + SES are added):

  Internet
     |
  [ALB] (sticky sessions for WebSocket)
     |
  [ECS Fargate] (NestJS + Socket.IO)
     |         |           |
  [RDS]    [S3]       [SES]
  (PostgreSQL) (files)  (emails)
     |
  [Redis] (Socket.IO adapter — only if multiple ECS tasks)
```

Key future considerations:
- ALB needs WebSocket support (sticky sessions or connection draining)
- Multiple ECS tasks require Socket.IO Redis adapter for cross-instance broadcasting
- SES requires verified domain/email, IAM policy, CDK stack
- ElastiCache Redis only needed if horizontal scaling beyond single instance
