# Business Rules — Unit 0: Database Foundation

## Entity-Level Validation Rules

### User
| Rule | Description | Enforcement |
|---|---|---|
| BR-U01 | Email must be unique across all users (including soft-deleted) | Unique DB constraint |
| BR-U02 | Email must be valid format | Application-level validation |
| BR-U03 | Password hash must use bcrypt (cost factor >= 10) | Application-level (AuthModule) |
| BR-U04 | New users must have `requiresPasswordChange = true` | Default value in schema |
| BR-U05 | Role must be one of: EMPLOYEE, PANEL_MEMBER, ADMIN | Enum constraint |
| BR-U06 | Deactivated users (`active = false`) cannot log in | Application-level (AuthService) |
| BR-U07 | Deactivating a user or changing role must invalidate all sessions | Application-level (AuthService) |

### Session
| Rule | Description | Enforcement |
|---|---|---|
| BR-S01 | Session token must be unique | Unique DB constraint |
| BR-S02 | Expired sessions must not be valid for authentication | Application-level check on `expiresAt` |
| BR-S03 | All sessions for a user must be deletable in bulk (invalidation) | Application-level (AuthService) |

### Campaign
| Rule | Description | Enforcement |
|---|---|---|
| BR-C01 | Date ordering: activeStartDate < evaluationStartDate < closedDate | Application-level validation |
| BR-C02 | Phase transitions follow strict order: DRAFT → ACTIVE → EVALUATION → CLOSED | Application-level + CampaignPhaseHistory |
| BR-C03 | Phase transitions are automatic based on scheduled dates | Application-level (cron job) |
| BR-C04 | Campaign name is required and non-empty | Application-level validation |
| BR-C05 | Only admins can create campaigns | Application-level (RBAC guard) |

### Category
| Rule | Description | Enforcement |
|---|---|---|
| BR-CAT01 | Category name must be unique | Unique DB constraint |
| BR-CAT02 | Deactivated categories cannot be selected for new ideas | Application-level filter |
| BR-CAT03 | Categories with associated ideas cannot be hard-deleted | Application-level check |

### Idea
| Rule | Description | Enforcement |
|---|---|---|
| BR-I01 | Title max 200 characters | Application-level validation + DB `@db.VarChar(200)` |
| BR-I02 | Ideas can only be submitted during campaign Active phase | Application-level (IdeasService) |
| BR-I03 | Submitted ideas are immutable (no field updates) | Application-level guard |
| BR-I04 | Draft ideas can be updated only by the original submitter | Application-level check |
| BR-I05 | Each idea must belong to exactly one campaign and one category | FK constraints |
| BR-I06 | Only employees can submit ideas | Application-level (RBAC guard) |

### File
| Rule | Description | Enforcement |
|---|---|---|
| BR-F01 | Allowed MIME types: image/png, image/jpeg, application/pdf, application/vnd.openxmlformats-officedocument.wordprocessingml.document | Application-level validation |
| BR-F02 | S3 key must be unique | Unique DB constraint |
| BR-F03 | Files are linked to ideas only | FK constraint |

### Evaluation
| Rule | Description | Enforcement |
|---|---|---|
| BR-E01 | One evaluation per panel member per idea | Unique composite constraint `(ideaId, evaluatorId)` |
| BR-E02 | Evaluations only during campaign Evaluation phase | Application-level (EvaluationsService) |
| BR-E03 | Only panel members can submit evaluations | Application-level (RBAC guard) |
| BR-E04 | Score values must be LOW, MEDIUM, or HIGH | Enum constraint |
| BR-E05 | Numeric values must match enum: LOW=1, MEDIUM=2, HIGH=3 | Application-level mapping |
| BR-E06 | Panel members cannot see others' scores until own submission | Application-level query filter |

### Comment
| Rule | Description | Enforcement |
|---|---|---|
| BR-CM01 | Content must be non-empty | Application-level validation |
| BR-CM02 | Comments are append-only (no user edits) | No update endpoint |
| BR-CM03 | Only admins can delete comments (moderation) | Application-level (RBAC guard) |
| BR-CM04 | Both employees and panel members can comment | Application-level (role check) |

### Recognition
| Rule | Description | Enforcement |
|---|---|---|
| BR-R01 | One badge per type per campaign (one GOLD, one SILVER, one BRONZE) | Unique composite constraint `(campaignId, badge)` |
| BR-R02 | Recognition created only when campaign transitions to CLOSED | Application-level (event-driven) |
| BR-R03 | Top 3 determined by composite score; tiebreaker = more evaluations | Application-level logic |
| BR-R04 | Composite score = average of (avgFeasibility, avgImpact, avgInnovation) | Application-level calculation |

### CampaignPhaseHistory
| Rule | Description | Enforcement |
|---|---|---|
| BR-PH01 | Every phase transition must be logged | Application-level (CampaignsService) |
| BR-PH02 | fromPhase and toPhase must be different | Application-level validation |
| BR-PH03 | Transitions must follow valid order | Application-level validation |

---

## Referential Integrity Rules

| Parent | Child | On Delete Parent | Rationale |
|---|---|---|---|
| User | Session | Cascade | Sessions are meaningless without user |
| User | Idea | Restrict | Ideas are business records, cannot lose submitter |
| User | Evaluation | Restrict | Evaluations are business records |
| User | Comment | Restrict | Comments reference author |
| User | Recognition | Restrict | Recognition references recipient |
| User | Campaign | Restrict | Campaign references creator |
| Campaign | Idea | Restrict | Ideas are business records within campaigns |
| Campaign | CampaignPhaseHistory | Cascade | History is part of campaign lifecycle |
| Campaign | Recognition | Cascade | Recognition is tied to campaign |
| Category | Idea | Restrict | Cannot delete category with ideas |
| Idea | File | Cascade | Files belong to idea |
| Idea | Evaluation | Cascade | Evaluations belong to idea |
| Idea | Comment | Cascade | Comments belong to idea |
| Idea | Recognition | Cascade | Recognition references idea |

---

## Default Values and Auto-Generated Fields

| Entity | Field | Default / Auto |
|---|---|---|
| All entities | id | Auto: `@default(cuid())` |
| All entities | createdAt | Auto: `@default(now())` |
| Most entities | updatedAt | Auto: `@updatedAt` |
| User | role | Default: `EMPLOYEE` |
| User | requiresPasswordChange | Default: `true` |
| User | active | Default: `true` |
| User | deletedAt | Default: `null` |
| Category | active | Default: `true` |
| Category | deletedAt | Default: `null` |
| Campaign | phase | Default: `DRAFT` |
| Idea | status | Default: `DRAFT` |
