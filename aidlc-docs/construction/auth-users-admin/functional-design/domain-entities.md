# Domain Entities — Unit 1: Auth, Users, Admin

## Schema Evolution from Unit 0

Unit 0 defined the full Prisma schema. Unit 1 introduces one schema addition and refines application-level usage of existing entities.

### New Entity: LoginAttempt

Tracks failed login attempts for brute-force protection with permanent lockout.

### Modified Entity: Category

Add optional `campaignId` FK for future campaign-specific categories (Q4 answer).

---

## New Entity

### LoginAttempt
| Field | Type | Constraints |
|---|---|---|
| id | String (CUID2) | PK, auto-generated |
| email | String | Not null, indexed |
| success | Boolean | Not null |
| ipAddress | String? | Optional (for audit) |
| createdAt | DateTime | Auto-set, second precision |

**Indexes**: Index on `email`. Index on `createdAt`. Composite index on `(email, success, createdAt)` for efficient lockout queries.

**Purpose**: Records every login attempt (success or failure). Used to determine if an account is locked (5 consecutive failures = permanent lockout until admin unlocks).

**Retention**: No automatic cleanup. Admin can purge old records if needed.

---

## Schema Modification: Category

Add optional FK to Campaign for future campaign-specific categories:

| Field | Type | Constraints |
|---|---|---|
| campaignId | String? | FK → Campaign.id, optional, null = global category |

**Behavior**: When `campaignId` is null, the category is global (available to all campaigns). When set, the category is specific to that campaign. Unit 1 only creates global categories — campaign-specific assignment deferred to Unit 2.

**Index**: Index on `campaignId` (nullable).

---

## Entities Used by Unit 1 (Defined in Unit 0)

### User (no schema changes)
Used as-is from Unit 0. Key fields for Unit 1:
- `email` — login credential
- `passwordHash` — bcrypt-hashed password
- `role` — EMPLOYEE | PANEL_MEMBER | ADMIN (static enum, no CRUD)
- `requiresPasswordChange` — forced password change flag
- `active` — admin deactivation flag
- `deletedAt` — soft delete (excluded from all queries)

### Session (no schema changes)
Used as-is from Unit 0. Key fields for Unit 1:
- `token` — unique session identifier
- `userId` — FK to User
- `expiresAt` — session expiry timestamp

### Category (schema addition: campaignId FK)
Used from Unit 0 with the addition of optional `campaignId`. Key fields for Unit 1:
- `name` — unique category name
- `description` — optional
- `active` — deactivation flag
- `deletedAt` — soft delete
- `campaignId` — optional FK to Campaign (new)

---

## DTOs (Data Transfer Objects)

### LoginDto
| Field | Type | Validation |
|---|---|---|
| email | string | Required, valid email format |
| password | string | Required, non-empty |

### ChangePasswordDto
| Field | Type | Validation |
|---|---|---|
| currentPassword | string | Required, non-empty |
| newPassword | string | Required, min 8 characters |
| logoutOtherSessions | boolean | Optional, default: false |

### CreateUserDto
| Field | Type | Validation |
|---|---|---|
| name | string | Required, non-empty, max 100 chars |
| email | string | Required, valid email format, unique |
| role | Role | Required, one of: EMPLOYEE, PANEL_MEMBER, ADMIN |

### UserFilterDto
| Field | Type | Validation |
|---|---|---|
| active | boolean? | Optional, filter by active status |
| role | Role? | Optional, filter by role |
| search | string? | Optional, search by name or email |
| page | number | Optional, default: 1, min: 1 |
| limit | number | Optional, default: 10, min: 1, max: 100 |

### ChangeRoleDto
| Field | Type | Validation |
|---|---|---|
| role | Role | Required, one of: EMPLOYEE, PANEL_MEMBER, ADMIN |

### CreateCategoryDto
| Field | Type | Validation |
|---|---|---|
| name | string | Required, non-empty, unique, max 100 chars |
| description | string? | Optional, max 500 chars |

### UpdateCategoryDto
| Field | Type | Validation |
|---|---|---|
| name | string | Required, non-empty, unique, max 100 chars |
| description | string? | Optional, max 500 chars |

---

## Response Types

### SessionResponse
| Field | Type | Description |
|---|---|---|
| token | string | Session token |
| expiresAt | string | ISO 8601 expiry timestamp |
| user | UserProfile | Authenticated user profile |
| requiresPasswordChange | boolean | Whether forced password change is needed |

### UserProfile
| Field | Type | Description |
|---|---|---|
| id | string | User ID |
| name | string | User name |
| email | string | User email |
| role | Role | User role |
| active | boolean | Active status |
| requiresPasswordChange | boolean | Password change flag |
| createdAt | string | ISO 8601 creation timestamp |

---

## Entity Relationship Additions

```
User 1──* LoginAttempt (by email)
Campaign 1──* Category (optional, for future campaign-specific categories)
```

### Text Alternative
```
+--------+     +--------------+
|  User  |---->| LoginAttempt |  (by email field, not FK)
+--------+     +--------------+

+----------+     +----------+
| Campaign |<----| Category |  (optional campaignId FK)
+----------+     +----------+
```

**Note**: LoginAttempt references User by email (not FK) because attempts are tracked even for non-existent emails to prevent user enumeration.
