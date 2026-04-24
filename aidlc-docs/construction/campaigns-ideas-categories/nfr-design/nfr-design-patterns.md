# NFR Design Patterns — Unit 2: Campaigns, Ideas, Categories

## 1. File Upload Pipeline Pattern

### Pattern: Multer Disk Storage with Early Rejection
File uploads are processed through a pipeline: Multer receives the multipart request, validates MIME type in the fileFilter callback (rejecting early before writing to disk), writes valid files to a temp directory, then the application moves the file to its final location and creates the DB record.

### Pipeline Flow
```
Client sends multipart/form-data (file + ideaId)
  |
  v
Multer fileFilter callback
  +-- Check MIME type against ALLOWED_MIME_TYPES
  |     If invalid → reject immediately (no temp file written)
  |     → BadRequestException("File type not allowed")
  +-- Check file size via Multer limits.fileSize (10 MB)
  |     If exceeded → Multer throws PayloadTooLargeException
  |
  v
Multer writes file to OS temp directory (diskStorage)
  → Filename: {uuid}-{sanitizedOriginalName}
  |
  v
Controller receives file (Express.Multer.File) + ideaId
  |
  v
FileStorageService.upload(file, ideaId, userId)
  |
  +-- Step 1: Find idea by ID
  |     If not found → delete temp file → throw NotFoundException
  |
  +-- Step 2: Check ownership
  |     If idea.submitterId != userId → delete temp file → throw ForbiddenException
  |
  +-- Step 3: Check idea status
  |     If idea.status != DRAFT → delete temp file → throw BadRequestException
  |
  +-- Step 4: Count existing files for idea
  |     If count >= MAX_FILES_PER_IDEA (10) → delete temp file → throw BadRequestException
  |
  +-- Step 5: Generate final storage path
  |     → {UPLOAD_DIR}/{ideaId}/{uuid}-{sanitizedFilename}
  |     → Ensure directory exists (mkdirSync recursive)
  |
  +-- Step 6: Move file from temp to final location
  |     → fs.rename(tempPath, finalPath)
  |     → If rename fails (cross-device): fs.copyFile + fs.unlink
  |
  +-- Step 7: Create File record in DB
  |     → prisma.file.create({ ideaId, filename, mimeType, sizeBytes, s3Key: relativePath })
  |
  +-- Step 8: Return FileMetadata response
  |
  v
On ANY error after Multer writes temp file:
  → try/finally: delete temp file if it still exists
  → Log error with correlationId
```

### Multer Configuration
```typescript
const ALLOWED_MIME_TYPES = [
  'image/png',
  'image/jpeg',
  'image/gif',
  'application/pdf',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
];

MulterModule.register({
  storage: diskStorage({
    destination: os.tmpdir(),
    filename: (req, file, cb) => {
      const uuid = crypto.randomUUID();
      const sanitized = sanitizeFilename(file.originalname);
      cb(null, `${uuid}-${sanitized}`);
    },
  }),
  limits: { fileSize: 10 * 1024 * 1024 },  // 10 MB
  fileFilter: (req, file, cb) => {
    if (ALLOWED_MIME_TYPES.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new BadRequestException('File type not allowed'), false);
    }
  },
});
```

### Error Handling
| Scenario | Temp File Cleanup | HTTP Status | Message |
|---|---|---|---|
| Invalid MIME type | No temp file created | 400 | "File type not allowed" |
| File too large | Multer handles cleanup | 413 | "File too large" |
| Idea not found | Delete temp file | 404 | "Idea not found" |
| Not draft owner | Delete temp file | 403 | "Forbidden" |
| Idea not in DRAFT | Delete temp file | 400 | "Files can only be attached to draft ideas" |
| Max files exceeded | Delete temp file | 400 | "Maximum 10 files per idea" |
| Disk write failure | Delete temp file | 500 | "Internal server error" |

---

## 2. File Download Streaming Pattern

### Pattern: NestJS StreamableFile with Ownership Check
Files are served by streaming from local disk through the NestJS process. No buffering — constant memory usage.

### Flow
```
GET /files/:id
  |
  v
FileStorageController.getFile(fileId, currentUser)
  |
  v
FileStorageService.getFileStream(fileId, userId)
  |
  +-- Step 1: Find File record by ID
  |     If not found → throw NotFoundException
  |
  +-- Step 2: Load associated idea (include submitter)
  |
  +-- Step 3: Access control check
  |     If idea.status = DRAFT AND idea.submitterId != userId
  |       → throw ForbiddenException (Q3: B — explicit 403)
  |
  +-- Step 4: Verify file exists on disk
  |     If not found → log warning → throw NotFoundException
  |
  +-- Step 5: Create read stream
  |     → fs.createReadStream(fullPath)
  |
  +-- Step 6: Return StreamableFile with headers
  |     → Content-Type: file.mimeType
  |     → Content-Disposition: attachment; filename="{file.filename}"
  |     → Content-Length: file.sizeBytes
  |
  v
NestJS streams file to client (no full buffering)
```

### Implementation Pattern
```typescript
@Get(':id')
@UseGuards(AuthGuard, RolesGuard)
@Roles()  // Any authenticated user
async getFile(
  @Param('id') id: string,
  @CurrentUser() user: User,
  @Res({ passthrough: true }) res: Response,
): Promise<StreamableFile> {
  const { stream, file } = await this.fileStorageService.getFileStream(id, user.id);
  res.set({
    'Content-Type': file.mimeType,
    'Content-Disposition': `attachment; filename="${file.filename}"`,
    'Content-Length': file.sizeBytes.toString(),
  });
  return new StreamableFile(stream);
}
```

---

## 3. Campaign Phase Transition Cron Pattern

### Pattern: Atomic Batch Transition with Comprehensive Logging
Cron runs every 5 minutes, queries all campaigns needing transition, and processes all transitions in a single database transaction.

### Flow
```
@Cron(CAMPAIGN_TRANSITION_CRON)  // */5 * * * *
checkAndTransitionCampaigns()
  |
  v
Step 1: Get current timestamp
  → const now = new Date()
  |
  v
Step 2: Query campaigns needing transition
  → prisma.campaign.findMany({
      where: {
        OR: [
          { phase: 'DRAFT', activeStartDate: { lte: now } },
          { phase: 'ACTIVE', evaluationStartDate: { lte: now } },
          { phase: 'EVALUATION', closedDate: { lte: now } },
        ]
      }
    })
  |
  v
Step 3: If no campaigns need transition
  → Log: { event: 'CAMPAIGN_CRON_RUN', transitionsCount: 0 }
  → Return (no-op)
  |
  v
Step 4: Process all transitions in single transaction (Q2: A)
  → prisma.$transaction(async (tx) => {
      for each campaign:
        a. Determine new phase (DRAFT→ACTIVE, ACTIVE→EVALUATION, EVALUATION→CLOSED)
        b. tx.campaign.update({ where: { id }, data: { phase: newPhase } })
        c. tx.campaignPhaseHistory.create({
             data: { campaignId, fromPhase, toPhase, transitionedAt: now }
           })
    })
  |
  v
Step 5: Log result
  → Log: { event: 'CAMPAIGN_CRON_RUN', transitionsCount, campaignIds, transitions }
  |
  v
On transaction failure:
  → All transitions rolled back (atomic)
  → Log error: { event: 'CAMPAIGN_CRON_ERROR', error, campaignIds }
  → Next cron run will retry all transitions
```

### One-Transition-Per-Campaign-Per-Run
If a campaign has missed multiple transitions (e.g., server was down and both activeStartDate and evaluationStartDate are in the past), only one transition is processed per cron run:
- First run: DRAFT → ACTIVE
- Next run (5 min later): ACTIVE → EVALUATION

This ensures all CampaignPhaseHistory records are created with distinct timestamps.

### Cron Configuration
```typescript
@Cron(process.env.CAMPAIGN_TRANSITION_CRON || '*/5 * * * *')
async checkAndTransitionCampaigns(): Promise<void> { ... }
```

---

## 4. Idea Ownership Access Control Pattern

### Pattern: Explicit 403 Forbidden for Non-Owner Draft Access
When a user attempts to access or modify a draft idea that belongs to another user, the API returns 403 Forbidden (Q3: B).

### Access Control Matrix
| Operation | Draft (Owner) | Draft (Non-Owner) | Submitted (Any Auth) |
|---|---|---|---|
| GET /ideas/:id | 200 OK | 403 Forbidden | 200 OK |
| PUT /ideas/:id/draft | 200 OK | 403 Forbidden | 400 Bad Request |
| POST /ideas/:id/submit | 200 OK | 403 Forbidden | 400 Bad Request |
| POST /files/upload (ideaId) | 200 OK | 403 Forbidden | 400 Bad Request |
| DELETE /files/:id | 200 OK | 403 Forbidden | 400 Bad Request |

### Implementation Pattern
```typescript
// Reusable ownership check in IdeasService
private async validateDraftOwnership(ideaId: string, userId: string): Promise<Idea> {
  const idea = await this.prisma.idea.findUnique({ where: { id: ideaId } });
  if (!idea) throw new NotFoundException('Idea not found');
  if (idea.submitterId !== userId) throw new ForbiddenException('Access denied');
  if (idea.status !== IdeaStatus.DRAFT) throw new BadRequestException('Only draft ideas can be modified');
  return idea;
}
```

### Listing Behavior
- `GET /ideas` — returns only SUBMITTED ideas (drafts excluded from public listing)
- `GET /ideas/my` — returns all ideas (DRAFT + SUBMITTED) for the current employee only
- No cross-user draft visibility at any endpoint

---

## 5. Campaign-Category Query Pattern

### Pattern: Global + Campaign-Specific Category Union
Categories available for a campaign are the union of global categories (campaignId IS NULL) and campaign-specific categories (campaignId = targetCampaignId). A category can only belong to one campaign (Q5: A — direct FK update).

### Query Pattern
```typescript
// Get available categories for a campaign
async getAvailableCategories(campaignId: string): Promise<Category[]> {
  return this.prisma.category.findMany({
    where: {
      active: true,
      deletedAt: null,
      OR: [
        { campaignId: null },           // Global categories
        { campaignId: campaignId },     // Campaign-specific categories
      ],
    },
    orderBy: { name: 'asc' },
  });
}
```

### Category Validation on Idea Submission
```typescript
// Validate category is available for the campaign
async validateCategoryForCampaign(categoryId: string, campaignId: string): Promise<void> {
  const category = await this.prisma.category.findFirst({
    where: {
      id: categoryId,
      active: true,
      deletedAt: null,
      OR: [
        { campaignId: null },
        { campaignId: campaignId },
      ],
    },
  });
  if (!category) throw new BadRequestException('Category is not available for this campaign');
}
```

### Campaign Creation — Category Association
When admin provides categoryIds during campaign creation:
```typescript
// Associate categories with campaign (update campaignId FK)
async associateCategories(campaignId: string, categoryIds: string[]): Promise<void> {
  // Validate all categories exist and are active
  const categories = await this.prisma.category.findMany({
    where: { id: { in: categoryIds }, active: true, deletedAt: null },
  });
  if (categories.length !== categoryIds.length) {
    throw new BadRequestException('One or more categories not found or inactive');
  }
  // Check none are already assigned to another campaign
  const alreadyAssigned = categories.filter(c => c.campaignId !== null);
  if (alreadyAssigned.length > 0) {
    throw new BadRequestException(
      `Categories already assigned to another campaign: ${alreadyAssigned.map(c => c.name).join(', ')}`
    );
  }
  // Update campaignId on each category
  await this.prisma.category.updateMany({
    where: { id: { in: categoryIds } },
    data: { campaignId },
  });
}
```

### Constraint
A category with a non-null campaignId belongs exclusively to that campaign. It cannot be shared across campaigns. Global categories (campaignId = null) are available to all campaigns.

---

## 6. Filename Sanitization Pattern

### Pattern: Strip Dangerous Characters, Preserve Readability
Sanitizes user-provided filenames to prevent path traversal and filesystem issues while keeping the filename human-readable.

### Sanitization Rules
```
Input: originalFilename from Multer

Step 1: Extract basename (strip any path components)
  → path.basename(filename)

Step 2: Replace dangerous characters
  → Replace /\\/: null bytes (\0), control characters (0x00-0x1F)
  → Replace with underscore '_'

Step 3: Replace path traversal sequences
  → Remove '../' and '..\\'
  → Remove leading dots (prevent hidden files)

Step 4: Trim whitespace
  → filename.trim()

Step 5: Enforce max length
  → Truncate to 255 characters (filesystem limit)

Step 6: Fallback for empty result
  → If sanitized name is empty → use 'unnamed-file'

Return: sanitized filename
```

### Implementation
```typescript
function sanitizeFilename(filename: string): string {
  let sanitized = path.basename(filename);
  // Remove null bytes and control characters
  sanitized = sanitized.replace(/[\x00-\x1f]/g, '');
  // Remove path traversal sequences
  sanitized = sanitized.replace(/\.\.\//g, '').replace(/\.\.\\/g, '');
  // Remove leading dots
  sanitized = sanitized.replace(/^\.+/, '');
  // Replace remaining dangerous characters
  sanitized = sanitized.replace(/[/\\:*?"<>|]/g, '_');
  // Trim and enforce max length
  sanitized = sanitized.trim().substring(0, 255);
  // Fallback
  return sanitized || 'unnamed-file';
}
```

### Storage Path Construction
```
Final path: {UPLOAD_DIR}/{ideaId}/{uuid}-{sanitizedFilename}

Example:
  UPLOAD_DIR = ./uploads
  ideaId = clxyz123abc
  uuid = a1b2c3d4-e5f6-7890-abcd-ef1234567890
  sanitizedFilename = my_proposal.pdf

  → ./uploads/clxyz123abc/a1b2c3d4-e5f6-7890-abcd-ef1234567890-my_proposal.pdf
```

The UUID prefix ensures uniqueness even if two files have the same sanitized name.

---

## 7. File Deletion Pattern

### Pattern: Dedicated Endpoint with Disk + DB Cleanup
Dedicated DELETE /files/:id endpoint (Q4: A) for removing individual files from draft ideas.

### Flow
```
DELETE /files/:id
  |
  v
FileStorageController.deleteFile(fileId, currentUser)
  |
  v
FileStorageService.deleteFile(fileId, userId)
  |
  +-- Step 1: Find File record by ID (include idea)
  |     If not found → throw NotFoundException
  |
  +-- Step 2: Check idea ownership
  |     If idea.submitterId != userId → throw ForbiddenException
  |
  +-- Step 3: Check idea status
  |     If idea.status != DRAFT → throw BadRequestException("Cannot remove files from submitted ideas")
  |
  +-- Step 4: Delete file from disk
  |     → fs.unlink(fullPath)
  |     → If file not found on disk: log warning, continue (DB record still deleted)
  |
  +-- Step 5: Delete File record from DB
  |     → prisma.file.delete({ where: { id: fileId } })
  |
  +-- Step 6: Log event
  |     → { event: 'FILE_DELETED', fileId, ideaId, deletedBy: userId }
  |
  +-- Step 7: Return ApiResponse<void>
```

---

## 8. Campaign Date Validation Pattern

### Pattern: Chronological Date Order Enforcement
Validates that campaign dates are in the future and in strict chronological order.

### Validation Flow
```
validateCampaignDates(activeStartDate, evaluationStartDate, closedDate)
  |
  +-- Step 1: Parse all dates to Date objects
  |
  +-- Step 2: Check all dates are in the future
  |     If any date <= now → throw BadRequestException("All campaign dates must be in the future")
  |
  +-- Step 3: Check chronological order
  |     If NOT (activeStartDate < evaluationStartDate < closedDate)
  |       → throw BadRequestException("Dates must be in order: activeStartDate < evaluationStartDate < closedDate")
  |
  v
Validation passed
```

---

## 9. Security Event Logging — Unit 2 Events

### Event Catalog Extension
| Event | Level | Fields | Trigger |
|---|---|---|---|
| CAMPAIGN_CREATED | info | campaignId, name, adminId | Admin creates campaign |
| CAMPAIGN_PHASE_TRANSITION | info | campaignId, fromPhase, toPhase | Cron transitions campaign |
| CAMPAIGN_CRON_RUN | info | transitionsCount, campaignIds | Every cron run (including no-op) |
| CAMPAIGN_CRON_ERROR | error | error, campaignIds | Cron transaction failure |
| IDEA_SUBMITTED | info | ideaId, campaignId, submitterId | Employee submits idea directly |
| IDEA_DRAFT_SAVED | info | ideaId, campaignId, submitterId | Employee saves draft |
| IDEA_DRAFT_UPDATED | info | ideaId, submitterId, changedFields | Employee updates draft |
| IDEA_DRAFT_SUBMITTED | info | ideaId, campaignId, submitterId | Employee submits draft |
| FILE_UPLOADED | info | fileId, ideaId, filename, mimeType, sizeBytes | File attached to draft |
| FILE_DELETED | info | fileId, ideaId, deletedBy | File removed from draft |
| FILE_VALIDATION_FAILED | warn | reason, filename, mimeType, sizeBytes | Invalid file rejected |
| FILE_DISK_MISSING | warn | fileId, s3Key | File record exists but disk file missing |
