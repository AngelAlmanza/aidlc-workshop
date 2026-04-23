# User Personas — Ideation Portal

---

## Persona 1: Employee (Idea Submitter)

**Name**: Alex — The Innovator
**Role**: Employee

**Characteristics**:
- Any employee within the organization regardless of department or seniority
- Has ideas for improving processes, products, or services
- Varying levels of technical proficiency
- Accesses the portal primarily during campaign periods

**Goals**:
- Submit well-structured ideas during active campaigns
- Save draft ideas and refine them before submission
- Attach supporting materials (images, documents) to strengthen proposals
- View final results and recognition after campaigns close
- Engage with other ideas through comments

**Pain Points**:
- Lack of a formal channel to share innovative ideas
- Uncertainty about what happens to submitted ideas
- No visibility into how ideas are evaluated or recognized
- Difficulty articulating ideas without structured guidance

**Motivations**:
- Recognition for innovative thinking
- Contributing to organizational improvement
- Potential awards and certificates for top ideas
- Peer engagement and feedback on ideas

---

## Persona 2: Panel Member (Evaluator)

**Name**: Jordan — The Evaluator
**Role**: Panel Member

**Characteristics**:
- Experienced professional with domain expertise
- Trusted to provide fair, independent assessments
- May evaluate ideas across multiple campaigns
- Self-selects which ideas to evaluate from the pool

**Goals**:
- Browse and self-select ideas to evaluate within active campaigns
- Score ideas independently across feasibility, impact, and innovation
- Provide fair categorical assessments (Low/Medium/High) without bias from other evaluators
- View aggregated scores after submitting own evaluation
- Leave constructive feedback via comments

**Pain Points**:
- Time constraints for thorough evaluation of many ideas
- Risk of bias if exposed to other evaluators' scores prematurely
- Difficulty comparing ideas without structured scoring dimensions
- Lack of context when evaluating ideas outside their expertise

**Motivations**:
- Identifying genuinely impactful ideas for the organization
- Contributing to a fair and transparent evaluation process
- Supporting innovation culture
- Professional recognition as a trusted evaluator

---

## Persona 3: Admin (System Manager)

**Name**: Sam — The Orchestrator
**Role**: Admin

**Characteristics**:
- Responsible for managing the portal, users, and campaigns
- Has full system access and configuration capabilities
- Manages the lifecycle of innovation campaigns
- First admin account is pre-seeded during deployment

**Goals**:
- Register new users with default passwords and assign appropriate roles
- Manage user accounts (deactivate, change roles)
- Create and manage time-bound innovation campaigns
- Define and maintain idea categories
- Moderate comments and maintain content quality
- Access detailed analytics including per-evaluator breakdowns
- Oversee the recognition process for top ideas

**Pain Points**:
- Manual user registration overhead
- Ensuring campaign timelines are properly managed
- Monitoring evaluation participation across panel members
- Generating recognition artifacts (certificates) efficiently

**Motivations**:
- Fostering a culture of innovation within the organization
- Ensuring fair and transparent evaluation processes
- Recognizing and rewarding top contributors
- Maintaining system integrity and user engagement

---

## Persona-to-Feature Mapping

| Feature Area | Employee | Panel Member | Admin |
|---|---|---|---|
| Authentication (FR-01) | Login, change password | Login, change password | Login, change password, register users |
| Idea Submission (FR-02) | Submit, draft, attach files | View ideas | View all ideas |
| Campaign Management (FR-03) | View active campaigns | View campaigns in evaluation | Create, manage campaigns |
| Evaluation (FR-04) | — | Self-select, score ideas | View all evaluations |
| Commenting (FR-05) | Comment on ideas | Comment on ideas | Moderate comments |
| Dashboards (FR-06) | View after campaign closes | View after own evaluation | Full access |
| Analytics (FR-07) | — | — | Full analytics access |
| Recognition (FR-08) | Receive recognition | — | Oversee recognition |
| Admin Features (FR-09) | — | — | User/category/config management |
