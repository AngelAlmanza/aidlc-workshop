# Domain Entities — Unit 2: Campaigns, Ideas, Categories

## Schema Evolution from Unit 1

Unit 2 introduces one schema modification to Campaign (maxIdeasPerEmployee) and no new models. All entities used by Unit 2 were defined in Unit 0. The FileStorageModule uses the existing File model. The local file system storage strategy replaces S3 for this version.

---

## Schema Modification: Campaign

Add configurable limit for ideas per employee per campaign:

| Field | Type | Constraints |
|---|---|---|
| maxIdeasPerEmployee | Int | Not null, default: 1, min: 1 |

**Behavior**: Admin sets this value when creating a campaign. Controls how many ideas a single employee can submit (including drafts) to that campaign. Default is 1 if not specified.

**Index**: No additional index needed (checked via application-level count query on Idea table filtered by campaignId + submitterId).

**Migration**: Add column with default value 1 to existing Campaign rows.

---

## Entities Used by Unit 2 (Defined in Unit 0, Modified in Unit 1)

### Campaign (schema addition: maxIdeasPerEmployee)
Key fields for Unit 2:
- `name` — campaign name
- `description` — campaign description
- `phase` — DRAFT | ACTIVE | EVALUATION | CLOSED
- `activeStartDate` — when campaign becomes active (submissions open)
- `evaluationStartDate` — when evaluation phase begins (submissions close)
- `closedDate` — when campaign closes (evaluation ends, recognition triggered)
- `createdById` — FK to admin who created the campaign
- `maxIdeasPerEmployee` — max ideas per employee (new)

### Idea (no schema changes)
Used as-is from Unit 0. Key fields for Unit 2:
- `title` — max 200 chars
- `description` — rich text
- `expectedImpact` — required text
- `implementationApproach` — optional text
- `status` — DRAFT | SUBMITTED
- `submitterId` — FK to User (employee)
- `campaignId` — FK to Campaign
- `categoryId` — FK to Category

### Category (no schema changes from Unit 1)
Used as-is. Key fields for Unit 2:
- `name` — unique category name
- `active` — deactivation flag
- `campaignId` — optional FK to Campaign (null = global, set = campaign-specific)

### CampaignPhaseHistory (no schema changes)
Used as-is from Unit 0. Records each automatic phase transition.

### File (no schema changes)
Used as-is from Unit 0. Key fields for Unit 2:
- `ideaId` — FK to Idea
- `filename` — original filename
- `mimeType` — file MIME type
- `sizeBytes` — file size in bytes
- `s3Key` — storage key (used as local file path in this version)

---

## DTOs (Data Transfer Objects)

### CreateCampaignDto
| Field | Type | Validation |
|---|---|---|
| name | string | Required, non-empty, max 200 chars |
| description | string | Required, non-empty |
| activeStartDate | string (ISO 8601) | Required, must be in the future |
| evaluationStartDate | string (ISO 8601) | Required, must be after activeStartDate |
| closedDate | string (ISO 8601) | Required, must be after evaluationStartDate |
| categoryIds | string[]? | Optional, array of category IDs to associate (campaign-specific) |
| maxIdeasPerEmployee | number? | Optional, default: 1, min: 1 |

### CampaignFilterDto
| Field | Type | Validation |
|---|---|---|
| status | CampaignPhase? | Optional, filter by phase |
| search | string? | Optional, search by name |
| page | number | Optional, default: 1, min: 1 |
| limit | number | Optional, default: 10, min: 1, max: 100 |

### CreateIdeaDto
| Field | Type | Validation |
|---|---|---|
| title | string | Required, non-empty, max 200 chars |
| description | string | Required, non-empty |
| expectedImpact | string | Required, non-empty |
| implementationApproach | string? | Optional |
| campaignId | string | Required, valid campaign ID |
| categoryId | string | Required, valid category ID |

### DraftIdeaDto
| Field | Type | Validation |
|---|---|---|
| title | string? | Optional (drafts can be partial), max 200 chars |
| description | string? | Optional |
| expectedImpact | string? | Optional |
| implementationApproach | string? | Optional |
| campaignId | string | Required (must associate with a campaign) |
| categoryId | string? | Optional (can be set later) |

### UpdateDraftDto
| Field | Type | Validation |
|---|---|---|
| title | string? | Optional, max 200 chars |
| description | string? | Optional |
| expectedImpact | string? | Optional |
| implementationApproach | string? | Optional |
| campaignId | string? | Optional (can change campaign) |
| categoryId | string? | Optional (can change category) |

### IdeaFilterDto
| Field | Type | Validation |
|---|---|---|
| campaignId | string? | Optional, filter by campaign |
| categoryId | string? | Optional, filter by category |
| status | IdeaStatus? | Optional, filter by status |
| search | string? | Optional, search by title |
| page | number | Optional, default: 1, min: 1 |
| limit | number | Optional, default: 10, min: 1, max: 100 |

### FileUploadValidation (not a DTO — internal validation)
| Constraint | Value |
|---|---|
| Max file size | 10 MB (10,485,760 bytes) |
| Max files per idea | 10 |
| Allowed MIME types | image/png, image/jpeg, image/gif, application/pdf, application/vnd.openxmlformats-officedocument.wordprocessingml.document, application/vnd.openxmlformats-officedocument.spreadsheetml.sheet |
| Allowed extensions | .png, .jpg, .jpeg, .gif, .pdf, .docx, .xlsx |

---

## Response Types

### CampaignResponse
| Field | Type | Description |
|---|---|---|
| id | string | Campaign ID |
| name | string | Campaign name |
| description | string | Campaign description |
| phase | CampaignPhase | Current phase |
| activeStartDate | string | ISO 8601 |
| evaluationStartDate | string | ISO 8601 |
| closedDate | string | ISO 8601 |
| maxIdeasPerEmployee | number | Max ideas per employee |
| categories | CategorySummary[] | Associated categories |
| createdBy | UserSummary | Admin who created |
| createdAt | string | ISO 8601 |

### IdeaResponse
| Field | Type | Description |
|---|---|---|
| id | string | Idea ID |
| title | string | Idea title |
| description | string | Rich text description |
| expectedImpact | string | Expected impact |
| implementationApproach | string? | Optional approach |
| status | IdeaStatus | DRAFT or SUBMITTED |
| campaign | CampaignSummary | Campaign info |
| category | CategorySummary | Category info |
| submitter | UserSummary | Submitter info |
| files | FileMetadata[] | Attached files |
| createdAt | string | ISO 8601 |
| updatedAt | string | ISO 8601 |

### IdeaDetail (extends IdeaResponse)
Same as IdeaResponse plus:
| Field | Type | Description |
|---|---|---|
| evaluationCount | number | Number of evaluations (0 if not in evaluation/closed phase) |
| commentCount | number | Number of comments |

### FileMetadata
| Field | Type | Description |
|---|---|---|
| id | string | File ID |
| filename | string | Original filename |
| mimeType | string | MIME type |
| sizeBytes | number | File size |
| url | string | Download URL (presigned or local path) |
| createdAt | string | ISO 8601 |

### CategorySummary
| Field | Type | Description |
|---|---|---|
| id | string | Category ID |
| name | string | Category name |

### CampaignSummary
| Field | Type | Description |
|---|---|---|
| id | string | Campaign ID |
| name | string | Campaign name |
| phase | CampaignPhase | Current phase |

### UserSummary
| Field | Type | Description |
|---|---|---|
| id | string | User ID |
| name | string | User name |

---

## Entity Relationship Additions

```
Campaign.maxIdeasPerEmployee (new field)
Campaign 1──* Category (via optional campaignId FK, existing)
```

### Text Alternative
```
+----------+     +----------+
| Campaign |<----| Category |  (optional campaignId FK — existing from Unit 1)
|  +maxIdea|     +----------+
|  PerEmpl.|
+----------+
     |
     v
+----------+     +----------+
|   Idea   |---->|   File   |  (local file system storage in this version)
+----------+     +----------+
```
