# Domain Entities — Unit 0: Database Foundation

## Enums

### Role
```
EMPLOYEE | PANEL_MEMBER | ADMIN
```
Static — no CRUD. Assigned at user registration, changeable by admin.

### CampaignPhase
```
DRAFT | ACTIVE | EVALUATION | CLOSED
```
Transitions are automatic based on admin-defined dates. Order: DRAFT → ACTIVE → EVALUATION → CLOSED.

### IdeaStatus
```
DRAFT | SUBMITTED
```
DRAFT: editable by submitter. SUBMITTED: immutable.

### ScoreValue
```
LOW | MEDIUM | HIGH
```
Categorical display values. Mapped to integers: LOW=1, MEDIUM=2, HIGH=3.

### BadgeType
```
GOLD | SILVER | BRONZE
```
Assigned to top 3 ideas when a campaign closes.

---

## Entity Definitions

### User
| Field | Type | Constraints |
|---|---|---|
| id | String (CUID2) | PK, auto-generated |
| email | String | Unique, not null |
| passwordHash | String | Not null |
| name | String | Not null |
| role | Role | Not null, default: EMPLOYEE |
| requiresPasswordChange | Boolean | Not null, default: true |
| active | Boolean | Not null, default: true |
| deletedAt | DateTime? | Null = active, non-null = soft-deleted |
| createdAt | DateTime | Auto-set, second precision |
| updatedAt | DateTime | Auto-updated, second precision |

**Indexes**: Unique on `email`. Index on `role`. Index on `active`.

**Soft Delete**: Supported via `deletedAt`. The `active` field is used for admin deactivation (user still exists but cannot log in). `deletedAt` is for permanent soft-removal.

**Note**: `active` and `deletedAt` serve different purposes — `active=false` means admin-deactivated (reversible), `deletedAt` means soft-deleted (permanent removal from queries).

---

### Session
| Field | Type | Constraints |
|---|---|---|
| id | String (CUID2) | PK, auto-generated |
| userId | String | FK → User.id, not null |
| token | String | Unique, not null |
| expiresAt | DateTime | Not null |
| createdAt | DateTime | Auto-set, second precision |

**Indexes**: Unique on `token`. Index on `userId`. Index on `expiresAt`.

**Relationships**: Many-to-one → User.

**Cascade**: Delete sessions when user is hard-deleted.

---

### Campaign
| Field | Type | Constraints |
|---|---|---|
| id | String (CUID2) | PK, auto-generated |
| name | String | Not null |
| description | String | Not null |
| phase | CampaignPhase | Not null, default: DRAFT |
| activeStartDate | DateTime | Not null |
| evaluationStartDate | DateTime | Not null |
| closedDate | DateTime | Not null |
| createdById | String | FK → User.id, not null |
| createdAt | DateTime | Auto-set, second precision |
| updatedAt | DateTime | Auto-updated, second precision |

**Indexes**: Index on `phase`. Index on `activeStartDate`, `evaluationStartDate`, `closedDate` (for cron transition queries).

**Relationships**: Many-to-one → User (creator/admin). One-to-many → Idea, CampaignPhaseHistory.

**Validation**: activeStartDate < evaluationStartDate < closedDate (enforced at application level).

---

### CampaignPhaseHistory
| Field | Type | Constraints |
|---|---|---|
| id | String (CUID2) | PK, auto-generated |
| campaignId | String | FK → Campaign.id, not null |
| fromPhase | CampaignPhase | Not null |
| toPhase | CampaignPhase | Not null |
| transitionedAt | DateTime | Not null, auto-set |

**Indexes**: Index on `campaignId`. Index on `transitionedAt`.

**Relationships**: Many-to-one → Campaign.

**Cascade**: Delete history when campaign is hard-deleted.

---

### Category
| Field | Type | Constraints |
|---|---|---|
| id | String (CUID2) | PK, auto-generated |
| name | String | Unique, not null |
| description | String? | Optional |
| active | Boolean | Not null, default: true |
| deletedAt | DateTime? | Null = active, non-null = soft-deleted |
| createdAt | DateTime | Auto-set, second precision |
| updatedAt | DateTime | Auto-updated, second precision |

**Indexes**: Unique on `name`. Index on `active`.

**Soft Delete**: Supported via `deletedAt`. `active` for admin deactivation, `deletedAt` for permanent soft-removal.

**Relationships**: One-to-many → Idea.

---

### Idea
| Field | Type | Constraints |
|---|---|---|
| id | String (CUID2) | PK, auto-generated |
| title | String | Not null, max 200 chars |
| description | String | Not null (rich text) |
| expectedImpact | String | Not null |
| implementationApproach | String? | Optional |
| status | IdeaStatus | Not null, default: DRAFT |
| submitterId | String | FK → User.id, not null |
| campaignId | String | FK → Campaign.id, not null |
| categoryId | String | FK → Category.id, not null |
| createdAt | DateTime | Auto-set, second precision |
| updatedAt | DateTime | Auto-updated, second precision |

**Indexes**: Index on `submitterId`. Index on `campaignId`. Index on `categoryId`. Index on `status`. Composite index on `(campaignId, status)`.

**Relationships**: Many-to-one → User (submitter), Campaign, Category. One-to-many → File, Evaluation, Comment.

**Immutability**: Once status = SUBMITTED, no field updates allowed (enforced at application level).

---

### File
| Field | Type | Constraints |
|---|---|---|
| id | String (CUID2) | PK, auto-generated |
| ideaId | String | FK → Idea.id, not null |
| filename | String | Not null (original filename) |
| mimeType | String | Not null |
| sizeBytes | Int | Not null |
| s3Key | String | Not null, unique |
| createdAt | DateTime | Auto-set, second precision |

**Indexes**: Index on `ideaId`. Unique on `s3Key`.

**Relationships**: Many-to-one → Idea.

**Cascade**: Delete files when idea is hard-deleted.

---

### Evaluation
| Field | Type | Constraints |
|---|---|---|
| id | String (CUID2) | PK, auto-generated |
| ideaId | String | FK → Idea.id, not null |
| evaluatorId | String | FK → User.id, not null |
| feasibility | ScoreValue | Not null |
| impact | ScoreValue | Not null |
| innovation | ScoreValue | Not null |
| feasibilityNumeric | Int | Not null (1, 2, or 3) |
| impactNumeric | Int | Not null (1, 2, or 3) |
| innovationNumeric | Int | Not null (1, 2, or 3) |
| createdAt | DateTime | Auto-set, second precision |

**Indexes**: Unique composite on `(ideaId, evaluatorId)` — one evaluation per panel member per idea. Index on `ideaId`. Index on `evaluatorId`.

**Relationships**: Many-to-one → Idea, User (evaluator).

**Denormalization**: Both enum (`feasibility`, `impact`, `innovation`) and numeric (`feasibilityNumeric`, `impactNumeric`, `innovationNumeric`) stored. Enum for display, numeric for aggregation queries (AVG, SUM).

---

### Comment
| Field | Type | Constraints |
|---|---|---|
| id | String (CUID2) | PK, auto-generated |
| ideaId | String | FK → Idea.id, not null |
| authorId | String | FK → User.id, not null |
| content | String | Not null |
| createdAt | DateTime | Auto-set, second precision |

**Indexes**: Index on `ideaId`. Index on `authorId`. Index on `createdAt` (for chronological listing).

**Relationships**: Many-to-one → Idea, User (author).

**Append-only**: No update operation. Admin can delete (hard delete for moderation).

---

### Recognition
| Field | Type | Constraints |
|---|---|---|
| id | String (CUID2) | PK, auto-generated |
| ideaId | String | FK → Idea.id, not null |
| campaignId | String | FK → Campaign.id, not null |
| userId | String | FK → User.id, not null (idea submitter) |
| badge | BadgeType | Not null |
| compositeScore | Float | Not null |
| evaluationCount | Int | Not null |
| createdAt | DateTime | Auto-set, second precision |

**Indexes**: Index on `campaignId`. Index on `userId`. Unique composite on `(campaignId, badge)` — one badge per type per campaign.

**Relationships**: Many-to-one → Idea, Campaign, User.

**Tiebreaker**: When composite scores are equal, the idea with more evaluations wins.

---

## Entity Relationship Summary

```
User 1──* Session
User 1──* Idea (submitter)
User 1──* Evaluation (evaluator)
User 1──* Comment (author)
User 1──* Recognition (recipient)
User 1──* Campaign (creator)

Campaign 1──* Idea
Campaign 1──* CampaignPhaseHistory
Campaign 1──* Recognition

Category 1──* Idea

Idea 1──* File
Idea 1──* Evaluation
Idea 1──* Comment
Idea 1──* Recognition
```

### Text Alternative
```
+--------+     +----------+     +----------+
|  User  |---->| Session  |     | Category |
|        |---->|  Idea    |<----|          |
|        |---->|Evaluation|     +----------+
|        |---->| Comment  |
|        |---->|Recognition|
|        |---->| Campaign |
+--------+     +----------+

+----------+     +-------+     +------------+
| Campaign |---->| Idea  |---->|    File     |
|          |---->|PhaseHx|     +------------+
|          |---->|Recog. |     | Evaluation |
+----------+     +-------+     +------------+
                  |            | Comment    |
                  +----------->+------------+
```
