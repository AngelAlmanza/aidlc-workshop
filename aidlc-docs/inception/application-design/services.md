# Service Layer Design — Ideation Portal

## Service Orchestration Patterns

### Pattern: Module-Internal Orchestration
Each NestJS module follows the Controller → Service → Repository pattern internally. Controllers handle HTTP concerns, services contain business logic, and Prisma handles data access.

### Pattern: Cross-Module Communication
Modules communicate via direct service injection (NestJS dependency injection). Modules export their services for other modules to import.

### Pattern: Event-Driven Side Effects
For operations with side effects across modules (e.g., campaign closure triggers recognition + notifications), use NestJS EventEmitter to decouple the trigger from the side effect.

---

## Service Orchestration Flows

### Flow 1: User Registration
```
Admin Request → UsersController → UsersService.create()
  → Hash default password (bcrypt)
  → Prisma: Insert user with requiresPasswordChange=true
  → Return created user
```

### Flow 2: User Deactivation
```
Admin Request → UsersController → UsersService.deactivate()
  → Prisma: Set user.active=false
  → AuthService.invalidateAllUserSessions(userId)
  → Return success
```

### Flow 3: Role Change
```
Admin Request → UsersController → UsersService.changeRole()
  → Prisma: Update user.role
  → AuthService.invalidateAllUserSessions(userId)
  → Return success
```

### Flow 4: Idea Submission
```
Employee Request → IdeasController → IdeasService.create()
  → IdeasService.validateCampaignActive(campaignId)
  → Prisma: Insert idea with status=SUBMITTED
  → Return ApiResponse<Idea>
```

### Flow 5: File Attachment Upload
```
Employee Request → FileStorageController → FileStorageService.upload()
  → Validate file type and size
  → Upload to S3 (encrypted)
  → Prisma: Insert file metadata linked to idea
  → Return file metadata with presigned URL
```

### Flow 6: Evaluation Submission
```
PanelMember Request → EvaluationsController → EvaluationsService.create()
  → Validate campaign in Evaluation phase
  → Validate panel member hasn't already evaluated this idea
  → Prisma: Insert evaluation scores
  → DashboardGateway.broadcastDashboardUpdate(campaignId)
  → DashboardGateway.broadcastLeaderboardUpdate(campaignId)
  → Return evaluation with aggregated scores
```

### Flow 7: Campaign Phase Transition (Automated)
```
@Cron('every minute') → CampaignsService.checkAndTransitionCampaigns()
  → Query campaigns where transition date <= now AND current phase != target phase
  → For each campaign:
    → Update phase in database
    → IF transitioning to CLOSED:
      → Emit 'campaign.closed' event
      → RecognitionService.identifyTopIdeas(campaignId)
      → NotificationsService.sendBulkRecognitionEmails(campaignId)
  → Log all transitions
```

### Flow 8: Dashboard Real-Time Update
```
EvaluationsService emits evaluation → DashboardGateway
  → DashboardService.getCampaignDashboard(campaignId)
  → DashboardService.getLeaderboard(campaignId)
  → Broadcast to all connected WebSocket clients subscribed to campaignId
  → Clients receive and update UI
```

### Flow 9: Recognition + Notification
```
CampaignClosed Event → RecognitionService.identifyTopIdeas(campaignId)
  → Calculate final composite scores
  → Select top 3 (tiebreaker: more evaluations)
  → Prisma: Insert recognition entries with badges
  → NotificationsService.sendBulkRecognitionEmails(campaignId)
    → For each top 3 submitter:
      → SES: Send recognition email
      → Log success/failure
```

### Flow 10: Certificate Data Retrieval
```
Employee Request → RecognitionController → RecognitionService.getCertificateData()
  → Prisma: Fetch recognition entry with idea + user + campaign details
  → Return structured data for client-side PDF generation (jsPDF)
```

---

## External Service Integrations

### AWS S3 (FileStorageModule)
- **Purpose**: Store idea attachments (images, documents)
- **Operations**: PutObject (upload), GetObject (presigned URL generation)
- **Configuration**: Bucket with encryption at rest, CORS for presigned uploads
- **Access**: Via AWS SDK v3 (@aws-sdk/client-s3)

### AWS SES (NotificationsModule)
- **Purpose**: Send recognition email notifications
- **Operations**: SendEmail
- **Configuration**: Verified sender domain, email templates
- **Access**: Via AWS SDK v3 (@aws-sdk/client-ses)

### PostgreSQL (via Prisma)
- **Purpose**: Primary data store for all application data
- **Access**: Prisma ORM with connection pooling
- **Configuration**: Docker container for local dev, RDS for production
- **Encryption**: TLS in transit, encryption at rest (RDS)

### WebSocket (DashboardModule)
- **Purpose**: Real-time dashboard and leaderboard updates
- **Implementation**: @nestjs/websockets with Socket.IO adapter
- **Authentication**: Token-based WebSocket authentication
- **Rooms**: Campaign-based rooms for targeted broadcasts
