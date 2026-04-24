# Code Generation Plan — Unit 2: Campaigns, Ideas, Categories

## Unit Context
- **Stories**: US-08 (Submit Idea), US-09 (Save Draft), US-10 (Attach Files), US-11 (Create Campaign), US-12 (Campaign Lifecycle), US-13 (View Active Campaigns)
- **Dependencies**: Unit 0 (Prisma, CommonModule), Unit 1 (AuthModule guards/decorators, CategoriesModule)
- **Modules**: CampaignsModule, IdeasModule, FileStorageModule
- **Schema Change**: Campaign.maxIdeasPerEmployee (Int, default: 1)

## Code Location
- Application code: `backend/src/` (workspace root)
- Tests: alongside source files (`*.spec.ts`)
- Documentation: `aidlc-docs/construction/campaigns-ideas-categories/code/`

## Story Traceability
- [x] US-08: Submit an Idea — IdeasModule (POST /ideas)
- [x] US-09: Save Idea as Draft — IdeasModule (POST /ideas/draft, PUT /ideas/:id/draft, POST /ideas/:id/submit)
- [x] US-10: Attach Files to Idea — FileStorageModule (POST /files/upload, GET /files/:id, DELETE /files/:id)
- [x] US-11: Create Campaign — CampaignsModule (POST /campaigns)
- [x] US-12: Manage Campaign Lifecycle — CampaignsModule (cron transition)
- [x] US-13: View Active Campaigns — CampaignsModule (GET /campaigns, GET /campaigns/:id)

---

## Generation Steps

### Step 1: Prisma Schema Update + Migration
- [x] Add `maxIdeasPerEmployee Int @default(1)` to Campaign model in `backend/prisma/schema.prisma`
- [x] Generate migration: `npx prisma migrate dev --name add-campaign-max-ideas-per-employee`
- [x] Regenerate Prisma Client

### Step 2: Environment Validation Update
- [x] Update `backend/src/config/env.validation.ts` — add UPLOAD_DIR, MAX_FILE_SIZE_MB, MAX_FILES_PER_IDEA, CAMPAIGN_TRANSITION_CRON
- [x] Update `backend/.env.example` — add Unit 2 environment variables

### Step 3: File Storage Configuration + Utilities
- [x] Create `backend/src/file-storage/file-storage.config.ts` — ALLOWED_MIME_TYPES, sanitizeFilename(), Multer config constants

### Step 4: CampaignsModule — DTOs
- [x] Create `backend/src/campaigns/dto/create-campaign.dto.ts`
- [x] Create `backend/src/campaigns/dto/campaign-filter.dto.ts`

### Step 5: CampaignsModule — Service
- [x] Create `backend/src/campaigns/campaigns.service.ts` — create, findAll, findById, validateCampaignActive, checkAndTransitionCampaigns (cron), associateCategories, validateCampaignDates, getAvailableCategories

### Step 6: CampaignsModule — Controller
- [x] Create `backend/src/campaigns/campaigns.controller.ts` — POST /campaigns, GET /campaigns, GET /campaigns/:id with Swagger decorators

### Step 7: CampaignsModule — Module Registration
- [x] Create `backend/src/campaigns/campaigns.module.ts` — imports AuthModule, exports CampaignsService

### Step 8: IdeasModule — DTOs
- [x] Create `backend/src/ideas/dto/create-idea.dto.ts`
- [x] Create `backend/src/ideas/dto/draft-idea.dto.ts`
- [x] Create `backend/src/ideas/dto/update-draft.dto.ts`
- [x] Create `backend/src/ideas/dto/idea-filter.dto.ts`

### Step 9: IdeasModule — Service
- [x] Create `backend/src/ideas/ideas.service.ts` — create, saveDraft, updateDraft, submitDraft, findAll, findByUser, findById, validateDraftOwnership, validateIdeaLimit, validateCategoryForCampaign

### Step 10: IdeasModule — Controller
- [x] Create `backend/src/ideas/ideas.controller.ts` — POST /ideas, POST /ideas/draft, GET /ideas/my, GET /ideas, GET /ideas/:id, PUT /ideas/:id/draft, POST /ideas/:id/submit with Swagger decorators

### Step 11: IdeasModule — Module Registration
- [x] Create `backend/src/ideas/ideas.module.ts` — imports AuthModule, CampaignsModule

### Step 12: FileStorageModule — Service
- [x] Create `backend/src/file-storage/file-storage.service.ts` — upload, getFileStream, deleteFile, ensureUploadDir

### Step 13: FileStorageModule — Controller
- [x] Create `backend/src/file-storage/file-storage.controller.ts` — POST /files/upload (multipart), GET /files/:id, DELETE /files/:id with Swagger decorators (@ApiConsumes, @ApiBody)

### Step 14: FileStorageModule — Module Registration
- [x] Create `backend/src/file-storage/file-storage.module.ts` — imports MulterModule with disk storage config

### Step 15: AppModule Update + .gitignore
- [x] Modify `backend/src/app.module.ts` — add CampaignsModule, IdeasModule, FileStorageModule imports
- [x] Update `backend/.gitignore` — add `uploads/` entry

### Step 16: Unit Tests
- [x] Create `backend/src/campaigns/campaigns.service.spec.ts` — campaign creation, date validation, cron transitions, category association, idea limit
- [x] Create `backend/src/campaigns/campaigns.controller.spec.ts` — endpoint routing, guards, Swagger
- [x] Create `backend/src/ideas/ideas.service.spec.ts` — submit, draft CRUD, ownership, limit check, category validation
- [x] Create `backend/src/ideas/ideas.controller.spec.ts` — endpoint routing, guards
- [x] Create `backend/src/file-storage/file-storage.service.spec.ts` — upload pipeline, download, delete, sanitization, validation
- [x] Create `backend/src/file-storage/file-storage.controller.spec.ts` — endpoint routing, guards, Multer

### Step 17: Code Generation Summary
- [x] Create `aidlc-docs/construction/campaigns-ideas-categories/code/code-generation-summary.md`

---

## File Summary

### New Files (~21 source + 6 test + 1 config + 1 doc = ~29 files)
| Path | Type |
|---|---|
| backend/src/campaigns/campaigns.module.ts | Module |
| backend/src/campaigns/campaigns.controller.ts | Controller |
| backend/src/campaigns/campaigns.service.ts | Service |
| backend/src/campaigns/dto/create-campaign.dto.ts | DTO |
| backend/src/campaigns/dto/campaign-filter.dto.ts | DTO |
| backend/src/ideas/ideas.module.ts | Module |
| backend/src/ideas/ideas.controller.ts | Controller |
| backend/src/ideas/ideas.service.ts | Service |
| backend/src/ideas/dto/create-idea.dto.ts | DTO |
| backend/src/ideas/dto/draft-idea.dto.ts | DTO |
| backend/src/ideas/dto/update-draft.dto.ts | DTO |
| backend/src/ideas/dto/idea-filter.dto.ts | DTO |
| backend/src/file-storage/file-storage.module.ts | Module |
| backend/src/file-storage/file-storage.controller.ts | Controller |
| backend/src/file-storage/file-storage.service.ts | Service |
| backend/src/file-storage/file-storage.config.ts | Config |
| backend/src/campaigns/campaigns.service.spec.ts | Test |
| backend/src/campaigns/campaigns.controller.spec.ts | Test |
| backend/src/ideas/ideas.service.spec.ts | Test |
| backend/src/ideas/ideas.controller.spec.ts | Test |
| backend/src/file-storage/file-storage.service.spec.ts | Test |
| backend/src/file-storage/file-storage.controller.spec.ts | Test |
| aidlc-docs/construction/campaigns-ideas-categories/code/code-generation-summary.md | Doc |

### Modified Files (~4 files)
| Path | Change |
|---|---|
| backend/prisma/schema.prisma | Add Campaign.maxIdeasPerEmployee |
| backend/src/config/env.validation.ts | Add 4 new env vars |
| backend/src/app.module.ts | Import 3 new modules |
| backend/.gitignore | Add uploads/ |
