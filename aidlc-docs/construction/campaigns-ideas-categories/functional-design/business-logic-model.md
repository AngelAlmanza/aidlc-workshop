# Business Logic Model — Unit 2: Campaigns, Ideas, Categories

## Campaign Flows

### Flow 1: Create Campaign (Admin)

```
1. Validate admin role (RolesGuard)
2. Validate CreateCampaignDto:
   a. name: non-empty, max 200 chars
   b. description: non-empty
   c. activeStartDate: valid ISO 8601, must be in the future
   d. evaluationStartDate: must be after activeStartDate
   e. closedDate: must be after evaluationStartDate
   f. maxIdeasPerEmployee: optional, default 1, min 1
3. If categoryIds provided:
   a. Validate each category exists and is active
   b. Validate no category is already assigned to another campaign
4. Create Campaign record with phase = DRAFT
5. Create CampaignPhaseHistory record (fromPhase: null, toPhase: DRAFT)
6. If categoryIds provided:
   a. Update each Category.campaignId = new campaign ID
7. Return ApiResponse<CampaignResponse>
```

### Flow 2: List Campaigns (Authenticated)

```
1. Validate authentication (AuthGuard)
2. Parse CampaignFilterDto from query params:
   a. status: optional CampaignPhase filter
   b. search: optional name search (case-insensitive LIKE)
   c. page, limit: pagination
3. Query campaigns with filters
4. Include: createdBy (UserSummary), categories (global + campaign-specific)
5. Return PaginatedResponse<CampaignResponse>
```

### Flow 3: Get Campaign Detail (Authenticated)

```
1. Validate authentication (AuthGuard)
2. Find campaign by ID
3. If not found: return 404
4. Include: createdBy, categories, phase history
5. Return ApiResponse<CampaignResponse>
```

### Flow 4: Automated Phase Transition (Cron — Every 5 Minutes)

```
1. Cron triggers CampaignsService.checkAndTransitionCampaigns()
2. Get current timestamp
3. Query all campaigns where:
   a. phase = DRAFT AND activeStartDate <= now
   b. OR phase = ACTIVE AND evaluationStartDate <= now
   c. OR phase = EVALUATION AND closedDate <= now
4. For each campaign needing transition:
   a. Determine new phase:
      - DRAFT → ACTIVE
      - ACTIVE → EVALUATION
      - EVALUATION → CLOSED
   b. Update campaign.phase = newPhase
   c. Create CampaignPhaseHistory record (fromPhase, toPhase, transitionedAt = now)
   d. Log transition: "Campaign {id} transitioned from {from} to {to}"
5. If any errors occur for a single campaign, log error and continue with remaining campaigns
```

**Cron Expression**: `*/5 * * * *` (every 5 minutes)

**Edge Cases**:
- If a campaign's activeStartDate AND evaluationStartDate are both in the past (e.g., server was down), the cron processes one transition per run. Next run picks up the next transition. This ensures all phase history records are created.
- Multiple campaigns can transition in the same cron run.

---

## Idea Flows

### Flow 5: Submit Idea Directly (Employee)

```
1. Validate employee role (RolesGuard)
2. Validate CreateIdeaDto:
   a. title: non-empty, max 200 chars
   b. description: non-empty
   c. expectedImpact: non-empty
   d. campaignId: required
   e. categoryId: required
3. Validate campaign exists and phase = ACTIVE
4. Validate category exists, is active, and is available for the campaign:
   a. Category.campaignId IS NULL (global) OR Category.campaignId = idea.campaignId
5. Count employee's ideas (DRAFT + SUBMITTED) for this campaign
6. If count >= campaign.maxIdeasPerEmployee: return 400 "Maximum ideas limit reached for this campaign"
7. Create Idea record with status = SUBMITTED, submitterId = current user
8. Return ApiResponse<IdeaResponse>
```

### Flow 6: Save Draft (Employee)

```
1. Validate employee role (RolesGuard)
2. Validate DraftIdeaDto:
   a. campaignId: required
   b. All other fields optional
3. Validate campaign exists and phase = ACTIVE
4. If categoryId provided: validate category exists, is active, and available for campaign
5. Count employee's ideas (DRAFT + SUBMITTED) for this campaign
6. If count >= campaign.maxIdeasPerEmployee: return 400 "Maximum ideas limit reached for this campaign"
7. Create Idea record with status = DRAFT, submitterId = current user
   a. For optional fields not provided, store as null/empty
8. Return ApiResponse<IdeaResponse>
```

### Flow 7: Update Draft (Employee — Owner Only)

```
1. Validate employee role (RolesGuard)
2. Find idea by ID
3. If not found: return 404
4. If idea.submitterId != current user: return 403 "You can only edit your own drafts"
5. If idea.status != DRAFT: return 400 "Only draft ideas can be edited"
6. Validate UpdateDraftDto fields (all optional)
7. If campaignId is being changed:
   a. Validate new campaign exists and phase = ACTIVE
   b. Count employee's ideas for the NEW campaign (excluding this draft)
   c. If count >= newCampaign.maxIdeasPerEmployee: return 400 "Maximum ideas limit reached for target campaign"
8. If categoryId is being changed:
   a. Determine target campaignId (new or existing)
   b. Validate category exists, is active, and available for target campaign
9. Update idea fields
10. Return ApiResponse<IdeaResponse>
```

### Flow 8: Submit Draft (Employee — Owner Only)

```
1. Validate employee role (RolesGuard)
2. Find idea by ID
3. If not found: return 404
4. If idea.submitterId != current user: return 403 "You can only submit your own drafts"
5. If idea.status != DRAFT: return 400 "Only draft ideas can be submitted"
6. Validate all required fields are present:
   a. title: non-empty
   b. description: non-empty
   c. expectedImpact: non-empty
   d. categoryId: non-null
7. Validate campaign still in ACTIVE phase
8. Validate category still active and available for campaign
9. Update idea.status = SUBMITTED
10. Return ApiResponse<IdeaResponse>
```

### Flow 9: List Submitted Ideas (Authenticated)

```
1. Validate authentication (AuthGuard)
2. Parse IdeaFilterDto from query params
3. Query ideas WHERE status = SUBMITTED
4. Apply filters: campaignId, categoryId, search (title LIKE)
5. Include: submitter (UserSummary), campaign (CampaignSummary), category (CategorySummary)
6. Return PaginatedResponse<IdeaResponse>
```

### Flow 10: List My Ideas (Employee)

```
1. Validate employee role (RolesGuard)
2. Query ideas WHERE submitterId = current user
3. Return ALL ideas (both DRAFT and SUBMITTED)
4. Include: campaign (CampaignSummary), category (CategorySummary), files (FileMetadata)
5. Return ApiResponse<IdeaResponse[]>
```

### Flow 11: Get Idea Detail (Authenticated)

```
1. Validate authentication (AuthGuard)
2. Find idea by ID
3. If not found: return 404
4. If idea.status = DRAFT AND idea.submitterId != current user: return 404 (hide existence)
5. Include: submitter, campaign, category, files, evaluationCount, commentCount
6. Return ApiResponse<IdeaDetail>
```

---

## File Storage Flows

### Flow 12: Upload File (Employee — Draft Owner Only)

```
1. Validate employee role (RolesGuard)
2. Receive file via Multer (multipart/form-data) + ideaId in body/params
3. Find idea by ID
4. If not found: return 404
5. If idea.submitterId != current user: return 403 "You can only upload files to your own ideas"
6. If idea.status != DRAFT: return 400 "Files can only be attached to draft ideas"
7. Validate file type:
   a. Check MIME type against allowed list
   b. If invalid: delete temp file, return 400 "File type not allowed"
8. Validate file size:
   a. If > 10 MB: delete temp file, return 400 "File exceeds maximum size of 10 MB"
9. Count existing files for this idea
10. If count >= 10: delete temp file, return 400 "Maximum 10 files per idea"
11. Generate storage path: uploads/{ideaId}/{uuid}-{originalFilename}
12. Move file from temp to storage path
13. Create File record (ideaId, filename, mimeType, sizeBytes, s3Key = storage path)
14. Return ApiResponse<FileMetadata>
```

### Flow 13: Get File / Download (Authenticated)

```
1. Validate authentication (AuthGuard)
2. Find File record by ID
3. If not found: return 404
4. Load associated idea
5. If idea.status = DRAFT AND idea.submitterId != current user: return 404
6. Serve file from local storage (stream response with correct Content-Type and Content-Disposition)
```

### Flow 14: Delete File (Employee — Draft Owner Only)

```
1. Validate employee role (RolesGuard)
2. Find File record by ID
3. If not found: return 404
4. Load associated idea
5. If idea.submitterId != current user: return 403
6. If idea.status != DRAFT: return 400 "Cannot remove files from submitted ideas"
7. Delete file from local storage
8. Delete File record from database
9. Return ApiResponse<void>
```

---

## Campaign-Category Query Logic

### Available Categories for a Campaign

```
SELECT * FROM Category
WHERE active = true
  AND deletedAt IS NULL
  AND (campaignId IS NULL OR campaignId = :targetCampaignId)
ORDER BY name ASC
```

This returns all global categories (campaignId IS NULL) plus any categories specifically assigned to the target campaign.

---

## Prisma Schema Changes

### Campaign Model Addition
```prisma
model Campaign {
  // ... existing fields ...
  maxIdeasPerEmployee Int @default(1)
}
```

### Migration
- Add `maxIdeasPerEmployee` column to Campaign table with default value 1
- Existing campaigns (if any from seed) get default value 1

---

## Local File Storage Configuration

### Directory Structure
```
backend/
  uploads/           # Git-ignored, created at startup
    {ideaId}/        # One directory per idea
      {uuid}-{filename}  # UUID prefix prevents collisions
```

### Environment Variables
| Variable | Default | Description |
|---|---|---|
| UPLOAD_DIR | ./uploads | Local file storage directory |
| MAX_FILE_SIZE_MB | 10 | Maximum file size in MB |
| MAX_FILES_PER_IDEA | 10 | Maximum files per idea |

### Startup
- FileStorageModule ensures UPLOAD_DIR exists on module initialization (mkdirSync recursive)
- Add `uploads/` to .gitignore

### Future S3 Migration
- FileStorageService interface remains the same
- Replace local fs operations with AWS S3 SDK calls
- s3Key field already stores the path — becomes the actual S3 key
- No changes needed to File model or controllers

---

## Cron Configuration

### Environment Variables
| Variable | Default | Description |
|---|---|---|
| CAMPAIGN_TRANSITION_CRON | */5 * * * * | Cron expression for phase transition check |

### NestJS Schedule Integration
- CampaignsModule imports ScheduleModule (already registered in AppModule from Unit 1)
- CampaignsService uses @Cron() decorator on checkAndTransitionCampaigns()
- Cron expression configurable via environment variable

---

## Error Scenarios

| Scenario | HTTP Status | Error Message |
|---|---|---|
| Campaign not found | 404 | "Campaign not found" |
| Idea not found | 404 | "Idea not found" |
| File not found | 404 | "File not found" |
| Campaign not in ACTIVE phase (idea submission) | 400 | "Campaign is not accepting submissions" |
| Max ideas per employee exceeded | 400 | "Maximum ideas limit reached for this campaign" |
| Draft edit by non-owner | 403 | "You can only edit your own drafts" |
| Edit submitted idea | 400 | "Only draft ideas can be edited" |
| Submit incomplete draft | 400 | "Draft is missing required fields: {fields}" |
| File type not allowed | 400 | "File type not allowed. Accepted: PNG, JPG, GIF, PDF, DOCX, XLSX" |
| File too large | 400 | "File exceeds maximum size of 10 MB" |
| Max files per idea exceeded | 400 | "Maximum 10 files per idea" |
| Category not available for campaign | 400 | "Category is not available for this campaign" |
| Invalid date order | 400 | "Dates must be in order: activeStartDate < evaluationStartDate < closedDate" |
| Date in the past | 400 | "All campaign dates must be in the future" |
