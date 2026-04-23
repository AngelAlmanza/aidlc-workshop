# Requirements Document — Ideation Portal

## Intent Analysis

- **User Request**: Build an Ideation Portal — a digital platform enabling employees to submit innovative ideas for transparent evaluation, scoring, and recognition
- **Request Type**: New Project (Greenfield)
- **Scope**: System-wide — multiple components (submission, evaluation, dashboards, analytics, recognition, campaigns)
- **Complexity**: Moderate-to-Complex — multiple user roles, scoring framework, real-time dashboards, campaign management, recognition system

---

## 1. Functional Requirements

### FR-01: User Authentication and Authorization
- The system shall support username/password authentication managed by the application
- Passwords shall be hashed using adaptive algorithms (bcrypt or argon2)
- Three static roles shall be supported: **Employee** (submitter), **Panel Member** (evaluator), **Admin** (system manager) — roles cannot be created, edited, or deleted
- New users are registered by an Admin with a default password
- On first login, the system shall force the user to change their default password before accessing any other feature
- Users can change their own password at any time after first login
- Role-based access control shall restrict features based on user role
- Session management with secure cookie attributes (Secure, HttpOnly, SameSite)
- Brute-force protection on login endpoints

### FR-02: Idea Submission
- Employees shall submit ideas through a structured form with the following fields:
  - Title (required, max 200 characters)
  - Description (required, rich text)
  - Category/Domain (required, selectable from admin-defined list)
  - Expected Impact (required, text)
  - Implementation Approach (optional, text)
- Ideas shall support optional file attachments (images and documents: PNG, JPG, PDF, DOCX)
- Employees shall be able to save ideas as drafts and resume editing later
- Ideas shall be associated with a specific campaign
- Submitted ideas shall be immutable (no edits after submission)

### FR-03: Campaign Management
- Admins shall create time-bound innovation campaigns with:
  - Campaign name and description
  - Active start date (when submissions open)
  - Evaluation start date (when submissions close and scoring begins)
  - Closed date (when evaluation ends and results/recognition become visible)
  - Status (Draft, Active, Evaluation, Closed)
- The system shall automatically transition campaigns between phases based on the admin-defined dates
- Ideas can only be submitted during the Active phase of a campaign
- Evaluation occurs during the Evaluation phase
- Results and recognition occur after campaign closure
- All dates must be chronological (Active start < Evaluation start < Closed date)

### FR-04: Idea Evaluation and Scoring
- Panel members shall self-select ideas to evaluate from the pool of submitted ideas within a campaign
- Each idea is scored across three dimensions:
  - **Feasibility**: Low / Medium / High
  - **Impact**: Low / Medium / High
  - **Innovation**: Low / Medium / High
- Categorical scores map to numeric values for aggregation: Low=1, Medium=2, High=3
- Panel members shall not see other panel members' scores until they have submitted their own evaluation for that idea
- After submitting their own score, a panel member can view aggregated scores for that idea
- Each panel member can evaluate a given idea only once

### FR-05: Commenting and Feedback
- Both panel members and employees can leave comments on submitted ideas
- Comments shall display the author name, role, and timestamp
- Comments are append-only (no editing or deletion by users; admins may moderate)

### FR-06: Dashboards and Leaderboards
- Real-time dashboard displaying all ideas within a campaign with:
  - Aggregated average scores per dimension (feasibility, impact, innovation)
  - Overall composite score (average of the three dimension averages)
  - Number of evaluations received per idea
- Leaderboard ranking ideas by composite score within a campaign
- Multi-dimensional comparative views (filter/sort by individual dimensions)
- Dashboard accessible to all authenticated users (scores visible only after campaign enters Evaluation phase or later)

### FR-07: Analytics
- Analytics view highlighting top-performing ideas per campaign
- Comparative analysis across evaluation criteria (bar charts, radar charts)
- Drill-down into individual idea scores showing per-evaluator breakdown (admin only)
- Export analytics data (CSV)

### FR-08: Recognition System
- After a campaign closes, the system shall identify the top 3 ideas by composite score
- Recognition includes:
  - Display on a dedicated recognition wall/page with badges
  - Email notification to the idea submitters
  - Generation of a downloadable certificate/award document (PDF)
- Recognition wall persists across campaigns (historical view)

### FR-09: Admin Features
- User management: register new users with a default password, deactivate users, change a user's role
- Roles are static (Employee, Panel Member, Admin) — no CRUD operations on roles themselves
- Campaign management (FR-03)
- Category management for idea submission form
- Moderation of comments (delete inappropriate content)
- System configuration (file upload size limits, etc.)

---

## 2. Non-Functional Requirements

### NFR-01: Performance
- Page load time under 2 seconds for dashboard views
- API response time under 500ms for standard CRUD operations
- Support up to 100 concurrent users

### NFR-02: Security
- All SECURITY extension rules (SECURITY-01 through SECURITY-15) are enforced as blocking constraints
- Encryption at rest and in transit for all data stores
- Input validation on all API endpoints
- HTTP security headers on all responses
- Least-privilege access policies for AWS resources
- Structured application-level logging (no PII in logs)
- Rate limiting on public-facing endpoints
- Secure credential management (no hardcoded secrets)

### NFR-03: Usability
- Responsive web design supporting desktop, tablet, and mobile browsers
- Intuitive navigation with clear role-based menus
- Accessible UI following ARIA guidelines

### NFR-04: Reliability
- Graceful error handling with user-friendly error messages
- Draft auto-save to prevent data loss
- Database backups

### NFR-05: Maintainability
- Clean separation of concerns (NestJS modules)
- Prisma ORM for type-safe database access
- TypeScript across frontend and backend
- Comprehensive API documentation

---

## 3. Technical Stack

| Layer | Technology |
|---|---|
| Frontend | React with TypeScript |
| Backend | Node.js with NestJS framework |
| Database | PostgreSQL (Docker container for local dev) |
| ORM | Prisma |
| Deployment | AWS (ECS, RDS, S3) |
| File Storage | AWS S3 for attachments |
| Email | AWS SES for notifications |

---

## 4. Constraints and Assumptions

- User base is small (under 100 employees) — no need for complex horizontal scaling
- Time-bound campaigns only (no continuous/always-open submission)
- Categorical scoring (Low/Medium/High) mapped to 1/2/3 for numeric aggregation
- File attachments are optional and limited to images (PNG, JPG) and documents (PDF, DOCX)
- Certificate generation will produce a PDF document
- Property-based testing enforced partially (pure functions and serialization round-trips only)
