# NFR Requirements — Unit 2: Campaigns, Ideas, Categories

## 1. Security Requirements

### SECURITY-01: Encryption at Rest and in Transit
**Status**: Compliant (extended in Unit 2)
- Database connections: inherited from Unit 0 (TLS in non-local environments)
- Local file storage: files stored on local disk — no encryption at rest for local dev
- Production migration path: S3 with server-side encryption (SSE-S3 or SSE-KMS) when migrating from local storage
- File downloads served over HTTPS in production (HSTS header from Unit 0)

### SECURITY-03: Application-Level Logging
**Status**: Compliant (extended in Unit 2)
- All Unit 2 operations logged via pino JSON lines (inherited LoggingInterceptor)
- Campaign-specific log entries:
  - Campaign created: `{ event: 'CAMPAIGN_CREATED', campaignId, adminId, correlationId }`
  - Phase transition: `{ event: 'CAMPAIGN_PHASE_TRANSITION', campaignId, fromPhase, toPhase, correlationId }`
  - Cron run: `{ event: 'CAMPAIGN_CRON_RUN', transitionsCount, campaignIds, correlationId }` (logged every run)
  - Cron no-op: `{ event: 'CAMPAIGN_CRON_RUN', transitionsCount: 0, correlationId }` (logged when no transitions needed)
- Idea-specific log entries:
  - Idea submitted: `{ event: 'IDEA_SUBMITTED', ideaId, campaignId, submitterId, correlationId }`
  - Draft saved: `{ event: 'IDEA_DRAFT_SAVED', ideaId, campaignId, submitterId, correlationId }`
  - Draft submitted: `{ event: 'IDEA_DRAFT_SUBMITTED', ideaId, campaignId, submitterId, correlationId }`
- File-specific log entries:
  - File uploaded: `{ event: 'FILE_UPLOADED', fileId, ideaId, filename, mimeType, sizeBytes, correlationId }`
  - File deleted: `{ event: 'FILE_DELETED', fileId, ideaId, deletedBy, correlationId }`
  - File validation failed: `{ event: 'FILE_VALIDATION_FAILED', reason, filename, mimeType, sizeBytes, correlationId }`
- PII exclusion: no file content logged, no user emails in general logs

### SECURITY-04: HTTP Security Headers
**Status**: Compliant (inherited from Unit 0)
- Helmet middleware already configured — no changes needed for Unit 2

### SECURITY-05: Input Validation
**Status**: Compliant (extended in Unit 2)
- All Unit 2 DTOs use class-validator decorators:
  - `CreateCampaignDto`: @IsNotEmpty(), @MaxLength(200), @IsDateString(), @IsOptional() @IsArray() @IsString({each:true}), @IsOptional() @IsInt() @Min(1)
  - `CampaignFilterDto`: @IsOptional() @IsEnum(CampaignPhase), @IsOptional() @IsString(), pagination validators
  - `CreateIdeaDto`: @IsNotEmpty(), @MaxLength(200), @IsString(), @IsOptional()
  - `DraftIdeaDto`: @IsOptional() @MaxLength(200), @IsString() for campaignId (required)
  - `UpdateDraftDto`: all fields @IsOptional()
  - `IdeaFilterDto`: @IsOptional() for all filters, pagination validators
- File upload validation (Multer + application-level):
  - MIME type validated against allowlist (not just file extension)
  - File size enforced by Multer limit (10 MB) + application-level check
  - Filename sanitized: strip path separators, null bytes, and special characters to prevent path traversal
  - File extension validated against allowlist as secondary check
- Prisma parameterized queries for all database operations (no raw string concatenation)
- ILIKE search uses parameterized `contains` mode in Prisma (safe from injection)

### SECURITY-08: Application-Level Access Control
**Status**: Compliant (extended in Unit 2)
- All Unit 2 endpoints protected by AuthGuard + RolesGuard (per-controller decoration from Unit 1)
- Object-level authorization enforced:
  - Draft ideas: only owner can view, edit, submit, or upload files (submitterId check)
  - File upload: only idea owner can attach files (ownership check)
  - File download: draft idea files restricted to owner (ownership check)
  - File deletion: only draft idea owner can delete files (ownership + status check)
- Function-level authorization:
  - Campaign creation: ADMIN only
  - Idea submission/drafts: EMPLOYEE only
  - File upload/delete: EMPLOYEE only (own ideas)
  - Listing/viewing: any authenticated user (submitted ideas only)
- CORS: inherited from Unit 0 (explicit origin, no wildcard)

### SECURITY-09: Security Hardening
**Status**: Compliant (extended in Unit 2)
- File upload hardening:
  - Filename sanitization prevents path traversal attacks (strip `../`, `..\\`, null bytes)
  - Files stored with UUID prefix to prevent filename collisions and guessing
  - Upload directory outside web root (not served statically)
  - MIME type validated server-side (not trusted from client Content-Type header alone)
  - Magic bytes validation recommended for future hardening (not in this version)
- Production error responses remain generic (inherited GlobalExceptionFilter)
- No directory listing on uploads/ (files served only through authenticated endpoint)

### SECURITY-10: Software Supply Chain
**Status**: Compliant (extended in Unit 2)
- New dependency: `multer` / `@nestjs/platform-express` (Multer built into NestJS platform-express — no new package)
- New dependency: `uuid` for file naming (or use Node.js crypto.randomUUID())
- All dependencies pinned with exact versions
- package-lock.json maintained

### SECURITY-11: Secure Design Principles
**Status**: Compliant
- File storage logic isolated in dedicated FileStorageModule
- Campaign lifecycle logic isolated in CampaignsModule
- Idea submission logic isolated in IdeasModule
- Rate limiting inherited from Unit 1 (100 req/min general)
- Misuse case addressed: file upload abuse — per-file size limit (10 MB), per-idea file count limit (10), MIME type allowlist, filename sanitization

### SECURITY-12: Authentication and Credential Management
**Status**: Compliant (inherited from Unit 1)
- No new authentication mechanisms in Unit 2
- All endpoints use existing session-based auth from Unit 1
- File access controlled through authenticated endpoints (no direct file URLs)

### SECURITY-13: Software and Data Integrity
**Status**: N/A for Unit 2
- No deserialization of untrusted data (DTOs validated via class-validator)
- File uploads are binary blobs — not deserialized or executed
- No CDN resources in backend

### SECURITY-14: Alerting and Monitoring
**Status**: Partially Applicable (inherited from Unit 1)
- Campaign and file events logged as structured JSON — queryable via CloudWatch
- Recommended alert triggers for Unit 2:
  - Cron job failures (CAMPAIGN_CRON_RUN with error)
  - File validation failures (potential abuse attempts)
  - Disk space warnings (OS-level monitoring)
- Alerting configuration deferred to Infrastructure Design

### SECURITY-15: Exception Handling and Fail-Safe Defaults
**Status**: Compliant (extended in Unit 2)
- File upload errors: temp file cleaned up on validation failure or storage error (try/finally)
- Cron job errors: individual campaign transition failures logged and skipped — does not block other transitions
- File not found on disk: return 404 (fail closed, do not expose file system paths)
- Campaign not in expected phase: deny operation (fail closed)
- Idea ownership mismatch: return 403 or 404 (fail closed, do not reveal existence of other users' drafts)
- Multer errors (file too large, wrong type): caught and mapped to 400 with generic message

### Non-Applicable Security Rules for Unit 2
| Rule | Status | Rationale |
|---|---|---|
| SECURITY-02 | N/A | No load balancers or API gateways in Unit 2 |
| SECURITY-06 | N/A | No IAM policies in Unit 2 (local file storage) |
| SECURITY-07 | N/A | No network configuration changes in Unit 2 |

---

## 2. Performance Requirements

### Endpoint Response Time Targets
| Endpoint | Target | Notes |
|---|---|---|
| POST /campaigns | < 200ms | Campaign creation + optional category association |
| GET /campaigns | < 200ms | Paginated listing with filters |
| GET /campaigns/:id | < 100ms | Single campaign with categories |
| POST /ideas | < 200ms | Idea submission with campaign/category validation |
| POST /ideas/draft | < 200ms | Draft save with campaign validation |
| PUT /ideas/:id/draft | < 200ms | Draft update with ownership check |
| POST /ideas/:id/submit | < 200ms | Draft submission with full validation |
| GET /ideas | < 200ms | Paginated listing with ILIKE search |
| GET /ideas/my | < 200ms | Employee's own ideas |
| GET /ideas/:id | < 150ms | Idea detail with joins |
| POST /files/upload | < 2000ms | File upload (disk I/O bound, up to 10 MB) |
| GET /files/:id | < 500ms | File download (streaming, size-dependent) |
| DELETE /files/:id | < 200ms | File deletion (disk + DB) |
| Cron (phase transitions) | < 5000ms | Batch query + updates for all campaigns |

### File Upload Performance
- Multer disk storage: temp file written to OS temp directory
- Move to final location: `fs.rename()` (same filesystem = instant, cross-filesystem = copy + delete)
- Target: < 2 seconds for 10 MB file on local disk
- Concurrent uploads: Node.js handles I/O asynchronously — no blocking

### File Download Performance
- NestJS StreamableFile: streams file from disk to response
- No full file buffering in memory — constant memory usage regardless of file size
- Target: throughput limited by disk I/O and network, not application

### Search Performance
- ILIKE pattern matching on idea title: acceptable for < 1000 ideas
- Prisma `contains` mode with `mode: 'insensitive'`: translates to ILIKE
- Index on title not needed for this scale — sequential scan acceptable
- For future scaling: add PostgreSQL GIN index or full-text search

### Cron Performance
- Single query to find all campaigns needing transition
- Batch update in a single transaction per campaign
- Target: < 5 seconds for 100 campaigns (well within 5-minute interval)
- Logged every run for operational visibility

---

## 3. Reliability Requirements

### Cron Job Resilience
- Cron runs every 5 minutes (`*/5 * * * *`)
- Single-instance execution (no distributed lock — single NestJS process)
- If a transition fails for one campaign, log error and continue with remaining campaigns
- If cron misses a run (e.g., server restart), next run catches up — transitions are idempotent (check current phase + date)
- Every run logged: `{ event: 'CAMPAIGN_CRON_RUN', transitionsCount, ... }` — even when no transitions needed
- One transition per campaign per cron run (prevents skipping phase history entries)

### File Storage Resilience
- Temp file cleanup: if validation fails or storage error occurs, temp file is deleted in finally block
- Upload directory created on module init (`mkdirSync` with `recursive: true`)
- File deletion: if DB delete succeeds but disk delete fails, log error (orphaned file on disk — acceptable for local dev)
- File download: if file missing from disk but record exists in DB, return 404 and log warning
- No application-level disk space limit — rely on OS monitoring and per-file/per-idea limits

### Error Handling Patterns (Unit 2 Specific)
| Scenario | Behavior | HTTP Status |
|---|---|---|
| Campaign not found | Not found error | 404 |
| Campaign not in ACTIVE phase (submission) | Bad request — campaign not accepting submissions | 400 |
| Idea not found | Not found error | 404 |
| Draft not owned by current user | Not found (hide existence) | 404 |
| Edit submitted idea | Bad request — only drafts can be edited | 400 |
| Max ideas per employee exceeded | Bad request — limit reached | 400 |
| Incomplete draft submission | Bad request — missing required fields | 400 |
| File type not allowed | Bad request — file type not allowed | 400 |
| File too large | Bad request — exceeds 10 MB limit | 413 |
| Max files per idea exceeded | Bad request — max 10 files | 400 |
| File not found (DB) | Not found error | 404 |
| File not found (disk) | Not found error + warning log | 404 |
| Category not available for campaign | Bad request — category not available | 400 |
| Invalid date order | Bad request — dates must be chronological | 400 |
| Cron transition error (single campaign) | Log error, skip campaign, continue | N/A (internal) |
| Disk write failure | Internal server error + cleanup temp file | 500 |

---

## 4. Maintainability Requirements

### Code Organization
- CampaignsModule: controller, service, DTOs, cron logic
- IdeasModule: controller, service, DTOs
- FileStorageModule: controller, service, Multer configuration, file validation
- Each module follows NestJS conventions: module, controller, service, DTOs, specs

### Testing Requirements
- Unit tests for: CampaignsService (CRUD, transition logic, date validation), IdeasService (submit, draft CRUD, ownership, limit check), FileStorageService (upload, download, delete, validation)
- Integration tests for: campaign lifecycle (create → auto-transition through phases), idea submission flow (draft → edit → submit), file upload/download/delete flow, campaign-category association
- Property-based testing (partial — per extension config): pure functions only (e.g., date validation logic, MIME type validation, filename sanitization)

---

## 5. Known Gaps and Mitigations

| Gap | SECURITY Rule | Mitigation | Priority |
|---|---|---|---|
| No magic bytes validation for uploads | SECURITY-09 | MIME type + extension allowlist provides reasonable protection | Low — add in future hardening |
| No disk space monitoring | SECURITY-14 | Per-file (10 MB) and per-idea (10 files) limits cap total storage growth | Low — OS-level monitoring sufficient |
| Local file storage not encrypted at rest | SECURITY-01 | Local dev only — production will use S3 with SSE | N/A for local dev |
| No distributed cron lock | SECURITY-11 | Single-instance deployment — add advisory lock when scaling | Low — single instance for now |
