# Logical Components — Unit 2: Campaigns, Ideas, Categories

## Component Architecture

```
+------------------------------------------------------------------+
|                        AppModule                                  |
|  (imports Unit 0 + Unit 1 + Unit 2 modules)                     |
|                                                                   |
|  +--- Unit 0 (inherited) ----------------------------------------|
|  | CommonModule | PrismaModule | HealthModule | ThrottlerModule  ||
|  +----------------------------------------------------------------|
|                                                                   |
|  +--- Unit 1 (inherited) ----------------------------------------|
|  | AuthModule | UsersModule | CategoriesModule                   ||
|  +----------------------------------------------------------------|
|                                                                   |
|  +--- Unit 2 (new) ----------------------------------------------|
|  |                                                                |
|  |  +--------------------+  +--------------------+               |
|  |  | CampaignsModule    |  |   IdeasModule      |               |
|  |  |                    |  |                    |               |
|  |  | - CampaignsCtrl    |  | - IdeasController  |               |
|  |  | - CampaignsService |  | - IdeasService     |               |
|  |  | - DTOs             |  | - DTOs             |               |
|  |  | - Cron logic       |  +--------------------+               |
|  |  +--------------------+                                       |
|  |                          +--------------------+               |
|  |                          | FileStorageModule  |               |
|  |                          |                    |               |
|  |                          | - FileStorageCtrl  |               |
|  |                          | - FileStorageSvc   |               |
|  |                          | - Multer config    |               |
|  |                          | - sanitizeFilename |               |
|  |                          +--------------------+               |
|  +----------------------------------------------------------------|
+------------------------------------------------------------------+
```

### Text Alternative
```
AppModule
  +-- Unit 0 (inherited):
  |     +-- CommonModule, PrismaModule, HealthModule, ThrottlerModule
  +-- Unit 1 (inherited):
  |     +-- AuthModule, UsersModule, CategoriesModule
  +-- Unit 2 (new):
        +-- CampaignsModule (campaign CRUD, cron transitions)
        +-- IdeasModule (idea submission, drafts, ownership)
        +-- FileStorageModule (file upload, download, delete, Multer)
```

---

## Unit 2 Module Details

### 1. CampaignsModule

**Purpose**: Campaign CRUD and automated phase transitions.

**Imports**: AuthModule (for guards + decorators)

**Exports**: CampaignsService (for IdeasModule to validate campaign phase)

| Component | Type | Responsibility |
|---|---|---|
| CampaignsController | Controller | Campaign CRUD endpoints |
| CampaignsService | Service | Campaign creation, listing, detail, phase transitions, category association, date validation |
| CreateCampaignDto | DTO | name, description, dates, categoryIds?, maxIdeasPerEmployee? |
| CampaignFilterDto | DTO | status?, search?, page, limit |

**CampaignsController Route Details**:

| Route | Method | Guards | Roles | Description |
|---|---|---|---|---|
| /campaigns | POST | ThrottlerGuard, AuthGuard, RolesGuard | ADMIN | Create campaign |
| /campaigns | GET | ThrottlerGuard, AuthGuard, RolesGuard | Any authenticated | List campaigns (paginated, filterable) |
| /campaigns/:id | GET | ThrottlerGuard, AuthGuard, RolesGuard | Any authenticated | Get campaign detail |

**CampaignsService Methods**:

| Method | Description |
|---|---|
| create(dto, adminId) | Validate dates, create campaign (DRAFT), associate categories, create initial phase history |
| findAll(filter) | Paginated campaign listing with phase/search filters, include categories |
| findById(id) | Campaign detail with categories and phase history |
| validateCampaignActive(campaignId) | Check campaign exists and phase = ACTIVE (used by IdeasModule) |
| checkAndTransitionCampaigns() | Cron: query + atomic batch transition + logging |
| associateCategories(campaignId, categoryIds) | Validate and update Category.campaignId |
| validateCampaignDates(activeStart, evalStart, closed) | Chronological order + future date validation |
| getAvailableCategories(campaignId) | Return global + campaign-specific active categories |

**Cron Registration**:
- `@Cron(process.env.CAMPAIGN_TRANSITION_CRON || '*/5 * * * *')` on `checkAndTransitionCampaigns()`
- ScheduleModule already imported in AppModule from Unit 0

---

### 2. IdeasModule

**Purpose**: Idea submission, draft management, and listing.

**Imports**: AuthModule (for guards + decorators), CampaignsModule (for campaign validation)

| Component | Type | Responsibility |
|---|---|---|
| IdeasController | Controller | Idea submission, draft CRUD, listing endpoints |
| IdeasService | Service | Idea creation, draft management, ownership validation, listing |
| CreateIdeaDto | DTO | title, description, expectedImpact, implementationApproach?, campaignId, categoryId |
| DraftIdeaDto | DTO | title?, description?, expectedImpact?, implementationApproach?, campaignId, categoryId? |
| UpdateDraftDto | DTO | All fields optional (including campaignId, categoryId) |
| IdeaFilterDto | DTO | campaignId?, categoryId?, status?, search?, page, limit |

**IdeasController Route Details**:

| Route | Method | Guards | Roles | Description |
|---|---|---|---|---|
| /ideas | POST | ThrottlerGuard, AuthGuard, RolesGuard | EMPLOYEE | Submit idea directly (status = SUBMITTED) |
| /ideas/draft | POST | ThrottlerGuard, AuthGuard, RolesGuard | EMPLOYEE | Save new draft |
| /ideas/my | GET | ThrottlerGuard, AuthGuard, RolesGuard | EMPLOYEE | List own ideas (drafts + submitted) |
| /ideas/:id | GET | ThrottlerGuard, AuthGuard, RolesGuard | Any authenticated | View idea detail (drafts: owner or 403) |
| /ideas/:id/draft | PUT | ThrottlerGuard, AuthGuard, RolesGuard | EMPLOYEE | Update draft (owner only) |
| /ideas/:id/submit | POST | ThrottlerGuard, AuthGuard, RolesGuard | EMPLOYEE | Submit draft (owner only) |
| /ideas | GET | ThrottlerGuard, AuthGuard, RolesGuard | Any authenticated | List submitted ideas (paginated) |

**Important**: `GET /ideas/my` and `POST /ideas/draft` must be defined before `GET /ideas/:id` and `PUT /ideas/:id/draft` in the controller to prevent NestJS from matching "my" or "draft" as `:id` parameters.

**IdeasService Methods**:

| Method | Description |
|---|---|
| create(dto, userId) | Validate campaign active, validate category, check idea limit, create with status SUBMITTED |
| saveDraft(dto, userId) | Validate campaign active, check idea limit, create with status DRAFT |
| updateDraft(id, dto, userId) | Validate ownership, validate new campaign/category if changed, update fields |
| submitDraft(id, userId) | Validate ownership, validate required fields present, validate campaign still active, set status SUBMITTED |
| findAll(filter) | Paginated listing of SUBMITTED ideas only, with ILIKE search on title |
| findByUser(userId) | All ideas (DRAFT + SUBMITTED) for the current employee |
| findById(id, userId, userRole) | Idea detail — if DRAFT and not owner, throw 403 |
| validateDraftOwnership(ideaId, userId) | Reusable: find idea, check owner, check DRAFT status |
| validateIdeaLimit(campaignId, userId, excludeIdeaId?) | Count ideas for campaign, check against maxIdeasPerEmployee |
| validateCategoryForCampaign(categoryId, campaignId) | Check category is active and available (global or campaign-specific) |

---

### 3. FileStorageModule

**Purpose**: File upload, download, deletion, and validation for idea attachments.

**Imports**: AuthModule (for guards + decorators), MulterModule (configured with disk storage)

| Component | Type | Responsibility |
|---|---|---|
| FileStorageController | Controller | File upload, download, delete endpoints |
| FileStorageService | Service | File storage operations, validation, disk management |
| file-storage.config.ts | Config | Multer configuration, ALLOWED_MIME_TYPES, sanitizeFilename utility |

**FileStorageController Route Details**:

| Route | Method | Guards | Roles | Description |
|---|---|---|---|---|
| /files/upload | POST | ThrottlerGuard, AuthGuard, RolesGuard | EMPLOYEE | Upload file to own draft idea |
| /files/:id | GET | ThrottlerGuard, AuthGuard, RolesGuard | Any authenticated | Download file (draft files: owner or 403) |
| /files/:id | DELETE | ThrottlerGuard, AuthGuard, RolesGuard | EMPLOYEE | Delete file from own draft idea |

**FileStorageService Methods**:

| Method | Description |
|---|---|
| upload(file, ideaId, userId) | Full upload pipeline: validate ownership → check limits → move file → create DB record |
| getFileStream(fileId, userId) | Find file → check access → verify disk → create read stream |
| deleteFile(fileId, userId) | Find file → check ownership → delete from disk → delete DB record |
| ensureUploadDir() | Create UPLOAD_DIR on module init (mkdirSync recursive) |

**Exported Utilities** (from file-storage.config.ts):

| Utility | Description |
|---|---|
| sanitizeFilename(filename) | Strip dangerous characters, path traversal sequences, enforce max length |
| ALLOWED_MIME_TYPES | Array of allowed MIME type strings |
| ALLOWED_EXTENSIONS | Map of MIME type to file extensions (for display in error messages) |

**Module Initialization**:
- `onModuleInit()`: call `ensureUploadDir()` to create uploads/ directory
- Add `uploads/` to `.gitignore`

---

## Module Dependency Graph

```
AppModule
  imports:
    - ConfigModule.forRoot({ isGlobal: true })     [Unit 0]
    - ScheduleModule.forRoot()                      [Unit 0]
    - ThrottlerModule.forRoot([...])                [Unit 0]
    - PrismaModule (global)                         [Unit 0]
    - LoggerModule.forRoot()                        [Unit 0]
    - CommonModule                                  [Unit 0]
    - HealthModule                                  [Unit 0]
    - AuthModule                                    [Unit 1]
    - UsersModule                                   [Unit 1]
    - CategoriesModule                              [Unit 1]
    - CampaignsModule                               [Unit 2 - NEW]
    - IdeasModule                                   [Unit 2 - NEW]
    - FileStorageModule                             [Unit 2 - NEW]
```

### Inter-Module Dependencies (Unit 2)
```
CampaignsModule
  +-- exports: CampaignsService (for IdeasModule)
  +-- injects: PrismaService (global), ConfigService (global), Logger

IdeasModule
  +-- imports: CampaignsModule (for campaign validation)
  +-- injects: PrismaService (global), CampaignsService, Logger

FileStorageModule
  +-- imports: MulterModule (configured)
  +-- injects: PrismaService (global), Logger
```

### Circular Dependency Prevention
- CampaignsModule exports CampaignsService → IdeasModule imports CampaignsModule
- IdeasModule does NOT export anything to CampaignsModule
- FileStorageModule is independent — no imports from Ideas or Campaigns modules
- FileStorageController receives ideaId as a parameter and queries Prisma directly for ownership checks
- No circular dependencies exist

---

## File Structure (Unit 2)

```
backend/src/
  campaigns/
    campaigns.module.ts
    campaigns.controller.ts
    campaigns.service.ts
    dto/
      create-campaign.dto.ts
      campaign-filter.dto.ts
  ideas/
    ideas.module.ts
    ideas.controller.ts
    ideas.service.ts
    dto/
      create-idea.dto.ts
      draft-idea.dto.ts
      update-draft.dto.ts
      idea-filter.dto.ts
  file-storage/
    file-storage.module.ts
    file-storage.controller.ts
    file-storage.service.ts
    file-storage.config.ts
```

**Total new files**: 15 source files (excluding tests)

---

## Prisma Schema Changes Summary

### Modified Model: Campaign
- New field: `maxIdeasPerEmployee Int @default(1)`

### Migration Required
```bash
npx prisma migrate dev --name add-campaign-max-ideas-per-employee
```

---

## Environment Variables (Unit 2 Additions)

| Variable | Type | Default | Validation |
|---|---|---|---|
| UPLOAD_DIR | string | ./uploads | Required, must be writable path |
| MAX_FILE_SIZE_MB | number | 10 | Optional, must be positive number |
| MAX_FILES_PER_IDEA | number | 10 | Optional, must be positive number |
| CAMPAIGN_TRANSITION_CRON | string | */5 * * * * | Optional, must be valid cron expression |

These are validated at startup via the existing env validation pattern from Unit 0.
