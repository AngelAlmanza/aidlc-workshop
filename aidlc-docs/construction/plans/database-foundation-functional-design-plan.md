# Functional Design Plan — Unit 0: Database Foundation

## Plan Overview
Design the complete database schema, seed data, and project scaffolding for the Ideation Portal.

---

## Clarifying Questions

### Q1: UUID Strategy
What UUID generation strategy should be used for primary keys?

A) Database-generated UUIDs (`uuid_generate_v4()` via PostgreSQL extension)
B) Application-generated UUIDs (e.g., `uuid` npm package in Prisma `@default(uuid())`)
C) CUID2 (collision-resistant, URL-friendly, Prisma `@default(cuid())`)

[Answer]: C

### Q2: Soft Delete Strategy
Should entities beyond categories support soft delete (an `active` or `deletedAt` field)?

A) Only categories use soft delete (as specified) — all other deletes are hard deletes
B) Soft delete for all major entities (users, campaigns, ideas, categories) via `deletedAt` timestamp
C) Soft delete for users and categories only — ideas and campaigns are never deleted

[Answer]: C

### Q3: Timestamp Precision
What timestamp precision should be used for `createdAt` / `updatedAt` fields?

A) Second precision (`timestamp(0)`) — sufficient for this scale
B) Millisecond precision (`timestamp(3)`) — Prisma default, good balance
C) Microsecond precision (`timestamp(6)`) — maximum precision

[Answer]: A

### Q4: Pre-Seeded Admin Account
What credentials should the pre-seeded admin account use?

A) Email: `admin@ideation-portal.com`, default password: `ChangeMe123!` (forced change on first login)
B) Email: `admin@localhost`, default password: `admin` (forced change on first login)
C) Configurable via environment variables (`ADMIN_EMAIL`, `ADMIN_DEFAULT_PASSWORD`)

[Answer]: X use seed file and add a command to package.json to seed database, then use email admin@carconnect.com.ec and password ChangeMe123!

### Q5: Session Storage
Where should user sessions be stored?

A) Database table (`Session` model in Prisma) — simple, consistent with the rest of the data
B) Redis (separate in-memory store) — faster lookups, natural TTL support
C) JWT tokens (stateless) — no server-side session storage needed

[Answer]:A

### Q6: File Metadata Storage
How should file attachment metadata be structured?

A) Separate `File` table linked to ideas via foreign key (one idea → many files)
B) JSON column on the `Idea` table storing an array of file metadata objects
C) Separate `File` table with a polymorphic `entityType`/`entityId` pattern (extensible to other entities)

[Answer]: A

### Q7: Evaluation Score Storage
How should categorical scores (Low/Medium/High) be stored in the database?

A) Store as enum values (Low, Medium, High) — convert to numeric only at aggregation time
B) Store as integers (1, 2, 3) directly — simpler aggregation queries
C) Store both: enum for display, integer for aggregation (denormalized)

[Answer]: C

### Q8: Campaign Phase Transition Audit
Should campaign phase transitions be logged in a separate audit/history table?

A) Yes — create a `CampaignPhaseHistory` table tracking each transition with timestamp
B) No — the current phase and dates on the campaign record are sufficient
C) Yes — but as a generic `AuditLog` table that can track changes across all entities

[Answer]: A

---

## Execution Plan

### Phase 1: Domain Entity Design
- [x] Define all Prisma models with fields, types, and relationships
- [x] Define enums (Role, CampaignPhase, IdeaStatus, ScoreValue, BadgeType)
- [x] Define indexes for query performance
- [x] Define unique constraints and composite keys

### Phase 2: Business Rules Documentation
- [x] Document entity-level validation rules and constraints
- [x] Document referential integrity rules
- [x] Document cascade behavior (on delete/update)
- [x] Document default values and auto-generated fields

### Phase 3: Seed Data Design
- [x] Define pre-seeded admin account structure
- [x] Define seed script logic (idempotent — safe to re-run)

### Phase 4: Project Scaffolding Design
- [x] Define NestJS project structure and CommonModule contents
- [x] Define Docker Compose configuration for PostgreSQL
- [x] Define environment variable schema (.env structure)
