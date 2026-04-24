# Business Rules — Unit 2: Campaigns, Ideas, Categories

## Campaign Rules

### Campaign Creation (Admin Only)
| Rule | Description | Enforcement |
|---|---|---|
| BR-CAMP-01 | Only admins can create campaigns | RBAC guard (ADMIN role required) |
| BR-CAMP-02 | Campaign name is required, non-empty, max 200 chars | DTO validation |
| BR-CAMP-03 | Campaign description is required, non-empty | DTO validation |
| BR-CAMP-04 | activeStartDate must be in the future (any future timestamp accepted) | Application-level validation |
| BR-CAMP-05 | Date order must be: activeStartDate < evaluationStartDate < closedDate | Application-level validation |
| BR-CAMP-06 | Campaign is created in DRAFT phase | Schema default |
| BR-CAMP-07 | createdById is set to the authenticated admin's user ID | Application-level (from request context) |
| BR-CAMP-08 | maxIdeasPerEmployee defaults to 1 if not provided, minimum value is 1 | DTO validation + schema default |
| BR-CAMP-09 | If categoryIds are provided, each must reference an existing active category | Application-level validation |
| BR-CAMP-10 | Campaign creation records an initial CampaignPhaseHistory entry (null → DRAFT) | Application-level |

### Campaign Listing and Viewing
| Rule | Description | Enforcement |
|---|---|---|
| BR-CAMP-11 | Any authenticated user can list campaigns | AuthGuard only |
| BR-CAMP-12 | Campaign listing supports filtering by phase via query param (?status=ACTIVE) | Application-level filter (CampaignFilterDto) |
| BR-CAMP-13 | Campaign listing supports search by name | Application-level filter |
| BR-CAMP-14 | Campaign listing supports pagination (page, limit) | Application-level (PaginatedResponse) |
| BR-CAMP-15 | Any authenticated user can view a single campaign by ID | AuthGuard only |
| BR-CAMP-16 | Campaign detail includes associated categories (global + campaign-specific) | Application-level join |

### Campaign Phase Transitions (Automated)
| Rule | Description | Enforcement |
|---|---|---|
| BR-CAMP-17 | Phase transitions are automatic based on scheduled dates — no manual trigger | Cron job (every 5 minutes) |
| BR-CAMP-18 | Transition order: DRAFT → ACTIVE → EVALUATION → CLOSED | Application-level validation |
| BR-CAMP-19 | DRAFT → ACTIVE: when current time >= activeStartDate | Cron check |
| BR-CAMP-20 | ACTIVE → EVALUATION: when current time >= evaluationStartDate | Cron check |
| BR-CAMP-21 | EVALUATION → CLOSED: when current time >= closedDate | Cron check |
| BR-CAMP-22 | Transitions are irreversible — cannot go back to a previous phase | Application-level validation |
| BR-CAMP-23 | Each transition creates a CampaignPhaseHistory record with timestamp | Application-level |
| BR-CAMP-24 | Cron job processes all campaigns needing transition in a single run | Application-level batch query |
| BR-CAMP-25 | Transition logging includes fromPhase, toPhase, and transitionedAt | CampaignPhaseHistory model |

---

## Idea Rules

### Idea Submission (Employee Only)
| Rule | Description | Enforcement |
|---|---|---|
| BR-IDEA-01 | Only employees can submit ideas | RBAC guard (EMPLOYEE role required) |
| BR-IDEA-02 | Ideas can only be submitted to campaigns in ACTIVE phase | Application-level validation (CampaignsService.validateCampaignActive) |
| BR-IDEA-03 | Title is required, non-empty, max 200 chars | DTO validation |
| BR-IDEA-04 | Description is required, non-empty | DTO validation |
| BR-IDEA-05 | Expected impact is required, non-empty | DTO validation |
| BR-IDEA-06 | Implementation approach is optional | DTO validation |
| BR-IDEA-07 | categoryId must reference an existing active category that is available for the campaign | Application-level validation |
| BR-IDEA-08 | Submitted idea status is set to SUBMITTED | Application-level |
| BR-IDEA-09 | Once status = SUBMITTED, no field updates are allowed (immutable) | Application-level check |
| BR-IDEA-10 | Employee cannot exceed maxIdeasPerEmployee for the campaign (count includes both DRAFT and SUBMITTED ideas) | Application-level count check |
| BR-IDEA-11 | submitterId is set to the authenticated employee's user ID | Application-level (from request context) |

### Draft Management (Employee Only)
| Rule | Description | Enforcement |
|---|---|---|
| BR-IDEA-12 | Only employees can save drafts | RBAC guard (EMPLOYEE role required) |
| BR-IDEA-13 | Drafts can only be created for campaigns in ACTIVE phase | Application-level validation |
| BR-IDEA-14 | Draft fields are partially optional — only campaignId is required | DTO validation (DraftIdeaDto) |
| BR-IDEA-15 | Drafts are private — only visible to the submitter | Application-level filter (submitterId = current user) |
| BR-IDEA-16 | Employee can edit all fields of a draft (title, description, impact, approach, campaign, category) | Application-level (UpdateDraftDto) |
| BR-IDEA-17 | When changing campaignId on a draft, the new campaign must be in ACTIVE phase | Application-level validation |
| BR-IDEA-18 | When changing campaignId, validate maxIdeasPerEmployee for the new campaign | Application-level count check |
| BR-IDEA-19 | Only the draft owner can edit their draft (submitterId must match current user) | Application-level ownership check |
| BR-IDEA-20 | Submitting a draft validates all required fields are present (title, description, expectedImpact, categoryId) | Application-level validation before status change |
| BR-IDEA-21 | Drafts that are not submitted before the campaign leaves ACTIVE phase remain as unsubmitted drafts | No automatic cleanup — drafts persist |

### Idea Listing and Viewing
| Rule | Description | Enforcement |
|---|---|---|
| BR-IDEA-22 | Any authenticated user can list submitted ideas | AuthGuard only |
| BR-IDEA-23 | Idea listing only returns ideas with status = SUBMITTED (drafts excluded) | Application-level WHERE clause |
| BR-IDEA-24 | Idea listing supports filtering by campaignId, categoryId, status, and search by title | Application-level filters (IdeaFilterDto) |
| BR-IDEA-25 | Idea listing supports pagination (page, limit) | Application-level (PaginatedResponse) |
| BR-IDEA-26 | GET /ideas/my returns all ideas (DRAFT + SUBMITTED) for the current employee | Application-level filter (submitterId = current user) |
| BR-IDEA-27 | Any authenticated user can view a single submitted idea by ID | AuthGuard + status check |
| BR-IDEA-28 | Idea detail includes submitter info, campaign info, category info, file metadata, evaluation count, and comment count | Application-level joins |
| BR-IDEA-29 | Draft ideas can only be viewed by their owner via GET /ideas/my or GET /ideas/:id (with ownership check) | Application-level ownership check |

---

## File Storage Rules

### File Upload (Employee Only)
| Rule | Description | Enforcement |
|---|---|---|
| BR-FILE-01 | Only employees can upload files | RBAC guard (EMPLOYEE role required) |
| BR-FILE-02 | Files can only be attached to ideas owned by the uploader | Application-level ownership check |
| BR-FILE-03 | Files can only be attached to ideas in DRAFT status | Application-level status check |
| BR-FILE-04 | Max file size: 10 MB (10,485,760 bytes) | Application-level validation (Multer limit) |
| BR-FILE-05 | Max files per idea: 10 | Application-level count check before upload |
| BR-FILE-06 | Allowed MIME types: image/png, image/jpeg, image/gif, application/pdf, application/vnd.openxmlformats-officedocument.wordprocessingml.document, application/vnd.openxmlformats-officedocument.spreadsheetml.sheet | Application-level validation |
| BR-FILE-07 | File is stored on local file system in uploads/{ideaId}/{uuid}-{originalFilename} | Application-level (FileStorageService) |
| BR-FILE-08 | s3Key field stores the relative file path (for future S3 migration) | Application-level |
| BR-FILE-09 | File metadata (filename, mimeType, sizeBytes, s3Key) is persisted in the File table | Application-level |
| BR-FILE-10 | Original filename is preserved in the File record | Application-level |

### File Download
| Rule | Description | Enforcement |
|---|---|---|
| BR-FILE-11 | Any authenticated user can download files from submitted ideas | AuthGuard + idea status check |
| BR-FILE-12 | Draft idea files can only be downloaded by the idea owner | Application-level ownership check |
| BR-FILE-13 | GET /files/:id returns a download URL (local file serve endpoint) | Application-level |
| BR-FILE-14 | File not found returns 404 | Application-level |

### File Deletion
| Rule | Description | Enforcement |
|---|---|---|
| BR-FILE-15 | Files are deleted from local storage when the File record is deleted | Application-level cleanup |
| BR-FILE-16 | Employee can remove files from their own draft ideas | Application-level ownership check |
| BR-FILE-17 | Files on submitted ideas cannot be removed | Application-level status check |

---

## Campaign-Category Association Rules

| Rule | Description | Enforcement |
|---|---|---|
| BR-CATCAMP-01 | Categories with campaignId = null are global and available for all campaigns | Application-level query |
| BR-CATCAMP-02 | Categories with campaignId set are specific to that campaign | Application-level query |
| BR-CATCAMP-03 | When submitting an idea, available categories = global categories + campaign-specific categories for that campaign | Application-level union query |
| BR-CATCAMP-04 | Only active categories are shown in idea submission dropdowns | Application-level filter (active = true) |
| BR-CATCAMP-05 | Admin can associate existing categories with a campaign at creation time via categoryIds | Application-level — sets campaignId on selected categories |
| BR-CATCAMP-06 | Deactivated categories are excluded from available categories even if associated with a campaign | Application-level filter |

---

## Route Protection Matrix

| Endpoint | Method | Allowed Roles | Notes |
|---|---|---|---|
| /campaigns | POST | ADMIN | Create campaign |
| /campaigns | GET | Any authenticated | List campaigns (filterable by phase) |
| /campaigns/:id | GET | Any authenticated | View campaign detail |
| /ideas | POST | EMPLOYEE | Submit idea (status = SUBMITTED) |
| /ideas/draft | POST | EMPLOYEE | Save new draft |
| /ideas/:id/draft | PUT | EMPLOYEE | Update existing draft (owner only) |
| /ideas/:id/submit | POST | EMPLOYEE | Submit a draft (owner only) |
| /ideas | GET | Any authenticated | List submitted ideas |
| /ideas/my | GET | EMPLOYEE | List own ideas (drafts + submitted) |
| /ideas/:id | GET | Any authenticated | View idea detail (drafts: owner only) |
| /files/upload | POST | EMPLOYEE | Upload file to own draft idea |
| /files/:id | GET | Any authenticated | Download file (draft files: owner only) |
| /files/:id | DELETE | EMPLOYEE | Remove file from own draft idea |
