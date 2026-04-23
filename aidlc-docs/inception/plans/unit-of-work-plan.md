# Unit of Work Plan — Ideation Portal

## Plan Overview
This plan decomposes the Ideation Portal into manageable units of work for the Construction phase. Since this is a monolithic application (single NestJS backend + single React frontend), units represent logical development groupings rather than independently deployable services.

---

## Clarifying Questions

Please answer the following questions by filling in the letter choice after each `[Answer]:` tag.

### Question 1
How should the system be decomposed into units of work for development?

A) By layer — Unit 1: Backend API (all NestJS modules), Unit 2: Frontend (all React features), Unit 3: Database schema + infrastructure
B) By functional domain — Unit 1: Auth + Users + Admin, Unit 2: Campaigns + Ideas + Categories, Unit 3: Evaluation + Dashboard + Analytics + Recognition, Unit 4: Frontend
C) Single unit — treat the entire application as one unit (backend + frontend + database together), designing and implementing incrementally
X) Other (please describe after [Answer]: tag below)

[Answer]: B

### Question 2
Should the database schema (Prisma) be designed and implemented as part of the backend unit, or as a separate foundational unit that must be completed first?

A) Part of the backend — schema evolves alongside backend module development
B) Separate foundational unit — full schema designed and migrated first, then backend and frontend build on top
X) Other (please describe after [Answer]: tag below)

[Answer]: X, first version of db schema should be designed and migrated at start of develop can be a foundational unit, after that it can be modified alongside backend module development

### Question 3
What is the preferred monorepo structure?

A) Flat — `backend/` and `frontend/` directories at workspace root
B) Packages-based — `packages/backend/` and `packages/frontend/` with a shared `packages/common/` for types
C) Single root with nested apps — `apps/api/` and `apps/web/` (Nx/Turborepo style)
X) Other (please describe after [Answer]: tag below)

[Answer]: A

---

## Execution Plan

### Phase 1: Unit Definition
- [x] Define units of work based on approved decomposition approach
- [x] Define responsibilities and scope for each unit
- [x] Document code organization strategy
- [x] Save to `aidlc-docs/inception/application-design/unit-of-work.md`

### Phase 2: Unit Dependencies
- [x] Map dependencies between units
- [x] Define execution order and prerequisites
- [x] Identify shared resources and interfaces
- [x] Save to `aidlc-docs/inception/application-design/unit-of-work-dependency.md`

### Phase 3: Story-to-Unit Mapping
- [x] Map all 28 user stories to their respective units
- [x] Verify complete coverage (no orphaned stories)
- [x] Identify cross-unit stories
- [x] Save to `aidlc-docs/inception/application-design/unit-of-work-story-map.md`

### Phase 4: Validation
- [x] Validate all stories are assigned to units
- [x] Validate unit boundaries are clean and dependencies are manageable
- [x] Validate execution order is feasible
