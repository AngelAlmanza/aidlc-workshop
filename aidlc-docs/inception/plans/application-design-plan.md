# Application Design Plan — Ideation Portal

## Plan Overview
This plan defines the approach for designing the high-level application architecture, components, services, and dependencies for the Ideation Portal.

---

## Clarifying Questions

Please answer the following questions by filling in the letter choice after each `[Answer]:` tag.

### Question 1
How should the backend API be organized?

A) Module-per-feature — each NestJS module encapsulates a full feature (e.g., AuthModule, IdeasModule, CampaignsModule, EvaluationsModule)
B) Layered — separate modules for controllers, services, and repositories across all features
C) Domain-driven — modules organized by business domain with shared kernel for cross-cutting concerns
X) Other (please describe after [Answer]: tag below)

[Answer]: A

### Question 2
How should the frontend be structured?

A) Feature-based — folders per feature (e.g., /features/ideas, /features/campaigns, /features/dashboard)
B) Component-type-based — folders by type (e.g., /components, /pages, /hooks, /services)
C) Hybrid — feature folders for complex features, shared folders for reusable components
X) Other (please describe after [Answer]: tag below)

[Answer]: A

### Question 3
How should the campaign lifecycle automation (scheduled state transitions) be implemented?

A) Cron job / scheduled task within the NestJS backend (e.g., @nestjs/schedule)
B) External scheduler (e.g., AWS EventBridge triggering a Lambda or ECS task)
C) Database-level triggers or stored procedures
X) Other (please describe after [Answer]: tag below)

[Answer]: A

### Question 4
How should real-time dashboard updates be delivered to the frontend?

A) Polling — frontend periodically fetches updated data (e.g., every 30 seconds)
B) WebSockets — server pushes updates to connected clients in real-time
C) Server-Sent Events (SSE) — server pushes one-way updates to clients
X) Other (please describe after [Answer]: tag below)

[Answer]: B

### Question 5
How should PDF certificate generation be handled?

A) Server-side generation using a library (e.g., PDFKit, Puppeteer) within the NestJS backend
B) Dedicated microservice or Lambda function for PDF generation
C) Client-side generation using a browser library (e.g., jsPDF)
X) Other (please describe after [Answer]: tag below)

[Answer]: C

---

## Execution Plan

### Phase 1: Component Identification
- [x] Identify backend NestJS modules and their responsibilities
- [x] Identify frontend feature components and pages
- [x] Identify shared/cross-cutting components (auth, logging, error handling)
- [x] Save to `aidlc-docs/inception/application-design/components.md`

### Phase 2: Component Methods
- [x] Define method signatures for each backend module (controllers + services)
- [x] Define frontend component interfaces and hooks
- [x] Define shared utility interfaces
- [x] Save to `aidlc-docs/inception/application-design/component-methods.md`

### Phase 3: Service Layer Design
- [x] Define service orchestration patterns
- [x] Define inter-service communication (module-to-module within NestJS)
- [x] Define external service integrations (S3, SES, database)
- [x] Save to `aidlc-docs/inception/application-design/services.md`

### Phase 4: Component Dependencies
- [x] Map dependency relationships between all modules
- [x] Define data flow patterns
- [x] Document communication patterns
- [x] Save to `aidlc-docs/inception/application-design/component-dependency.md`

### Phase 5: Consolidated Design
- [x] Create consolidated application design document
- [x] Validate design completeness and consistency
- [x] Save to `aidlc-docs/inception/application-design/application-design.md`
