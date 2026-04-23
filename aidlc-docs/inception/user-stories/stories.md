# User Stories — Ideation Portal

Stories are organized by feature area (Feature-Based breakdown).
Priority uses MoSCoW: Must Have, Should Have, Could Have, Won't Have.
Acceptance criteria: 4-6 detailed items per story.

---

## Feature: Authentication and User Management (FR-01, FR-09)

### US-01: Admin Login
**As an** Admin, **I want to** log in with my pre-seeded credentials **so that** I can access the system and begin managing users and campaigns.

**Priority**: Must Have
**Persona**: Admin

**Acceptance Criteria**:
1. Admin can log in with the pre-seeded username and password
2. On first login with default password, the system forces a password change before granting access to any other feature
3. After changing the default password, the admin is redirected to the admin dashboard
4. Failed login attempts are tracked and brute-force protection activates after 5 consecutive failures
5. Session is created with secure cookie attributes (Secure, HttpOnly, SameSite)

---

### US-02: Register New User
**As an** Admin, **I want to** register new users with a default password and assigned role **so that** employees and panel members can access the portal.

**Priority**: Must Have
**Persona**: Admin

**Acceptance Criteria**:
1. Admin can create a new user by providing: name, email, and role (Employee, Panel Member, or Admin)
2. A default password is automatically assigned to the new user
3. The system validates that the email is unique across all users
4. The new user appears in the user management list with status "Active"
5. The new user is flagged as requiring a password change on first login

---

### US-03: First Login Password Change
**As a** newly registered user, **I want to** be forced to change my default password on first login **so that** my account is secured with a personal password.

**Priority**: Must Have
**Persona**: Employee, Panel Member, Admin

**Acceptance Criteria**:
1. On first login with the default password, the system redirects to a password change screen
2. The user cannot navigate to any other page until the password is changed
3. The new password must meet minimum requirements (8+ characters, checked against breached password lists)
4. After successful password change, the user is redirected to their role-appropriate dashboard
5. The "requires password change" flag is cleared after successful change

---

### US-04: User Login
**As a** registered user, **I want to** log in with my credentials **so that** I can access the portal features appropriate to my role.

**Priority**: Must Have
**Persona**: Employee, Panel Member, Admin

**Acceptance Criteria**:
1. User can log in with email and password
2. After successful login, the user is redirected to their role-appropriate dashboard
3. Failed login attempts trigger brute-force protection after 5 consecutive failures
4. Session expires after a defined inactivity period
5. Role-based navigation is displayed based on the user's assigned role

---

### US-05: Change Password
**As a** registered user, **I want to** change my password at any time **so that** I can maintain account security.

**Priority**: Should Have
**Persona**: Employee, Panel Member, Admin

**Acceptance Criteria**:
1. User can access a "Change Password" option from their profile/settings
2. User must provide current password and new password
3. New password must meet minimum requirements (8+ characters)
4. System confirms successful password change
5. Existing sessions remain valid after password change

---

### US-06: Deactivate User
**As an** Admin, **I want to** deactivate a user account **so that** former employees or reassigned staff can no longer access the portal.

**Priority**: Must Have
**Persona**: Admin

**Acceptance Criteria**:
1. Admin can deactivate a user from the user management list
2. Deactivated users cannot log in
3. The backend immediately invalidates all active sessions for the deactivated user so that any subsequent request forces a logout
4. Deactivated users' previously submitted ideas and evaluations remain in the system
5. Admin can view both active and deactivated users in the management list

---

### US-07: Change User Role
**As an** Admin, **I want to** change a user's role **so that** I can grant or revoke evaluation privileges as needed.

**Priority**: Must Have
**Persona**: Admin

**Acceptance Criteria**:
1. Admin can change a user's role from the user management screen
2. Only the three static roles are available: Employee, Panel Member, Admin
3. The backend immediately invalidates all active sessions for the affected user so that any subsequent request forces a logout, ensuring the user re-authenticates with the new role
4. The system logs the role change with timestamp and admin who made the change
5. Previous actions by the user (ideas, evaluations) remain associated with the user regardless of role change

---

## Feature: Idea Submission (FR-02)

### US-08: Submit an Idea
**As an** Employee, **I want to** submit an idea through a structured form during an active campaign **so that** my innovation can be evaluated by the panel.

**Priority**: Must Have
**Persona**: Employee

**Acceptance Criteria**:
1. Employee can access the submission form only during an active campaign's submission phase
2. The form includes: Title (required, max 200 chars), Description (required, rich text), Category (required, from admin-defined list), Expected Impact (required), Implementation Approach (optional)
3. The idea is associated with the currently active campaign
4. After submission, the idea status is set to "Submitted" and cannot be edited
5. Employee receives a confirmation message upon successful submission

---

### US-09: Save Idea as Draft
**As an** Employee, **I want to** save my idea as a draft **so that** I can refine it before submitting.

**Priority**: Must Have
**Persona**: Employee

**Acceptance Criteria**:
1. Employee can save a partially completed idea form as a draft
2. Drafts are accessible from the employee's "My Ideas" section
3. Employee can resume editing a draft at any time during the active campaign
4. Drafts are not visible to panel members or other employees
5. Drafts that are not submitted before the campaign's submission phase ends remain as unsubmitted drafts

---

### US-10: Attach Files to Idea
**As an** Employee, **I want to** optionally attach images and documents to my idea **so that** I can provide supporting materials.

**Priority**: Should Have
**Persona**: Employee

**Acceptance Criteria**:
1. Employee can attach files during idea creation or draft editing
2. Supported formats: PNG, JPG (images) and PDF, DOCX (documents)
3. File size limits are enforced (configurable by admin)
4. Attachments are optional — ideas can be submitted without them
5. Attached files are viewable by panel members during evaluation
6. Files are stored securely in S3 with encryption at rest

---

## Feature: Campaign Management (FR-03)

### US-11: Create Campaign
**As an** Admin, **I want to** create a time-bound innovation campaign with defined phase transition dates **so that** the campaign lifecycle runs automatically.

**Priority**: Must Have
**Persona**: Admin

**Acceptance Criteria**:
1. Admin can create a campaign with: name, description, and a date for each phase transition (Active start date, Evaluation start date, Closed date)
2. Campaign is created in "Draft" status
3. All dates must be in the future and in chronological order (Active start < Evaluation start < Closed date)
4. Admin can define which categories are available for this campaign
5. Campaign appears in the admin's campaign management list with all scheduled transition dates visible

---

### US-12: Manage Campaign Lifecycle
**As the** system, **I want to** automatically transition a campaign through its lifecycle phases based on the admin-defined dates **so that** submission, evaluation, and recognition happen on schedule without manual intervention.

**Priority**: Must Have
**Persona**: System (configured by Admin)

**Acceptance Criteria**:
1. Campaign lifecycle: Draft → Active → Evaluation → Closed
2. The system automatically transitions the campaign to "Active" on the scheduled Active start date
3. The system automatically transitions the campaign to "Evaluation" on the scheduled Evaluation start date, closing submissions
4. The system automatically transitions the campaign to "Closed" on the scheduled Closed date, ending evaluation and triggering recognition
5. Each transition is logged with a timestamp for audit purposes
6. Transitions are irreversible (cannot go back to a previous phase)

---

### US-13: View Active Campaigns
**As an** Employee, **I want to** see currently active campaigns **so that** I know where to submit my ideas.

**Priority**: Must Have
**Persona**: Employee

**Acceptance Criteria**:
1. Employee can see a list of campaigns in "Active" status
2. Each campaign shows: name, description, and remaining submission time
3. Employee can click into a campaign to access the idea submission form
4. Campaigns in other phases (Draft, Evaluation, Closed) are not shown in the active list
5. If no campaigns are active, a message indicates no open campaigns

---

## Feature: Evaluation and Scoring (FR-04)

### US-14: Self-Select Ideas to Evaluate
**As a** Panel Member, **I want to** browse submitted ideas and self-select which ones to evaluate **so that** I can focus on ideas within my area of expertise.

**Priority**: Must Have
**Persona**: Panel Member

**Acceptance Criteria**:
1. Panel member can browse all submitted ideas within a campaign in "Evaluation" phase
2. Each idea shows: title, category, and submission date
3. Panel member can select an idea to begin evaluation
4. Ideas already evaluated by this panel member are marked as "Evaluated"
5. Panel member can filter ideas by category

---

### US-15: Score an Idea
**As a** Panel Member, **I want to** score an idea across feasibility, impact, and innovation dimensions **so that** the idea receives a fair, independent evaluation.

**Priority**: Must Have
**Persona**: Panel Member

**Acceptance Criteria**:
1. Panel member can score an idea on three dimensions: Feasibility, Impact, Innovation
2. Each dimension uses a categorical scale: Low, Medium, High
3. Panel member cannot see other evaluators' scores before submitting their own
4. After submitting, the panel member can view the aggregated scores for that idea
5. Each panel member can evaluate a given idea only once (no re-scoring)
6. An optional comment can be added alongside the evaluation

---

### US-16: View Aggregated Scores After Evaluation
**As a** Panel Member, **I want to** see aggregated scores for an idea after I submit my evaluation **so that** I can understand how my assessment compares to the consensus.

**Priority**: Should Have
**Persona**: Panel Member

**Acceptance Criteria**:
1. After submitting an evaluation, the panel member sees the average score per dimension for that idea
2. The number of evaluations completed is displayed
3. The panel member's own scores are highlighted for comparison
4. Individual other evaluators' scores are not shown (only aggregates)

---

## Feature: Commenting and Feedback (FR-05)

### US-17: Comment on an Idea
**As a** registered user (Employee or Panel Member), **I want to** leave comments on submitted ideas **so that** I can provide feedback or ask questions.

**Priority**: Should Have
**Persona**: Employee, Panel Member

**Acceptance Criteria**:
1. Any authenticated user can leave a comment on a submitted idea
2. Comments display: author name, role badge, and timestamp
3. Comments are append-only (users cannot edit or delete their own comments)
4. Comments are ordered chronologically (oldest first)
5. Empty comments are rejected with a validation message

---

### US-18: Moderate Comments
**As an** Admin, **I want to** delete inappropriate comments **so that** the platform maintains a professional and constructive environment.

**Priority**: Should Have
**Persona**: Admin

**Acceptance Criteria**:
1. Admin can delete any comment from any idea
2. Deleted comments are removed from the visible comment thread
3. The system logs the deletion with: admin who deleted, timestamp, and original comment content
4. A confirmation prompt is shown before deletion to prevent accidental removal

---

## Feature: Dashboards and Leaderboards (FR-06)

### US-19: View Campaign Dashboard
**As a** registered user, **I want to** view a dashboard showing all ideas and their aggregated scores within a campaign **so that** I can understand the overall innovation landscape.

**Priority**: Must Have
**Persona**: Employee, Panel Member, Admin

**Acceptance Criteria**:
1. Dashboard displays all submitted ideas within a selected campaign
2. For each idea: title, category, average feasibility/impact/innovation scores, composite score, and evaluation count
3. Scores are only visible when the campaign is in "Evaluation" or "Closed" phase
4. Employees can only see scores after the campaign is "Closed"
5. Dashboard updates in real-time as new evaluations are submitted (for Panel Members and Admins during Evaluation phase)

---

### US-20: View Leaderboard
**As a** registered user, **I want to** see a leaderboard ranking ideas by composite score **so that** I can identify the top-performing ideas.

**Priority**: Must Have
**Persona**: Employee, Panel Member, Admin

**Acceptance Criteria**:
1. Leaderboard ranks ideas by composite score (average of feasibility, impact, innovation averages) in descending order
2. Top 3 ideas are visually highlighted
3. Users can filter/sort by individual dimensions (feasibility, impact, or innovation)
4. Leaderboard is accessible for campaigns in "Evaluation" phase (Panel Members, Admins) and "Closed" phase (all users)
5. Employees see the leaderboard only after the campaign is "Closed"

---

## Feature: Analytics (FR-07)

### US-21: View Campaign Analytics
**As an** Admin, **I want to** view analytics for a campaign highlighting top-performing ideas and comparative analysis **so that** I can make informed decisions about innovation investments.

**Priority**: Should Have
**Persona**: Admin

**Acceptance Criteria**:
1. Analytics view shows top-performing ideas ranked by composite score
2. Comparative bar charts display scores across all three evaluation dimensions
3. Radar charts provide multi-dimensional comparison of selected ideas
4. Admin can drill down into individual idea scores showing per-evaluator breakdown
5. Analytics are available for campaigns in "Evaluation" or "Closed" phase

---

### US-22: Export Analytics Data
**As an** Admin, **I want to** export analytics data as CSV **so that** I can perform further analysis or share reports with stakeholders.

**Priority**: Could Have
**Persona**: Admin

**Acceptance Criteria**:
1. Admin can export campaign analytics data as a CSV file
2. Export includes: idea title, category, submitter, average scores per dimension, composite score, evaluation count
3. Export covers all ideas within the selected campaign
4. File is downloaded to the admin's browser
5. Export is available for campaigns in "Closed" phase

---

## Feature: Recognition System (FR-08)

### US-23: Identify Top 3 Ideas
**As the** system, **I want to** automatically identify the top 3 ideas by composite score when a campaign closes **so that** recognition can be awarded.

**Priority**: Must Have
**Persona**: System (triggered by Admin closing campaign)

**Acceptance Criteria**:
1. When a campaign transitions to "Closed", the system calculates final composite scores
2. The top 3 ideas are identified by highest composite score
3. In case of a tie, ideas with more evaluations rank higher
4. Top 3 ideas are flagged with recognition badges (Gold, Silver, Bronze)
5. Recognition data is persisted for historical viewing

---

### US-24: Display Recognition Wall
**As a** registered user, **I want to** view a recognition wall showing top ideas across all campaigns **so that** I can see the organization's best innovations.

**Priority**: Must Have
**Persona**: Employee, Panel Member, Admin

**Acceptance Criteria**:
1. Recognition wall displays top 3 ideas from each closed campaign
2. Each recognized idea shows: title, submitter name, campaign name, badge (Gold/Silver/Bronze), and composite score
3. Recognition wall is ordered by campaign (most recent first)
4. Users can click into a recognized idea to view its full details
5. The recognition wall is accessible to all authenticated users

---

### US-25: Send Recognition Email Notification
**As the** system, **I want to** send email notifications to the submitters of top 3 ideas **so that** they are formally acknowledged.

**Priority**: Should Have
**Persona**: System (automated)

**Acceptance Criteria**:
1. When top 3 ideas are identified, the system sends an email to each submitter
2. Email includes: congratulations message, idea title, ranking (1st/2nd/3rd), campaign name
3. Email is sent via AWS SES
4. Failed email deliveries are logged for admin review
5. Email content is professional and branded

---

### US-26: Generate Recognition Certificate
**As an** Employee whose idea was recognized, **I want to** download a certificate/award document **so that** I have a formal record of my achievement.

**Priority**: Could Have
**Persona**: Employee

**Acceptance Criteria**:
1. A downloadable PDF certificate is generated for each top 3 idea submitter
2. Certificate includes: submitter name, idea title, ranking, campaign name, date
3. Certificate is accessible from the recognition wall and the employee's profile
4. Certificate uses a professional template with organization branding
5. Certificate is generated on-demand (not pre-generated)

---

## Feature: Admin Configuration (FR-09)

### US-27: Manage Idea Categories
**As an** Admin, **I want to** create and manage idea categories **so that** employees can classify their submissions.

**Priority**: Must Have
**Persona**: Admin

**Acceptance Criteria**:
1. Admin can create new categories with a name and optional description
2. Admin can edit existing category names and descriptions
3. Admin can deactivate categories (deactivated categories are not shown in submission forms)
4. Categories in use by existing ideas cannot be deleted, only deactivated
5. Categories are available across all campaigns unless campaign-specific categories are defined

---

### US-28: Configure System Settings
**As an** Admin, **I want to** configure system-level settings **so that** the portal operates according to organizational policies.

**Priority**: Could Have
**Persona**: Admin

**Acceptance Criteria**:
1. Admin can configure file upload size limits for attachments
2. Admin can configure session timeout duration
3. Admin can view system health/status information
4. Settings changes take effect immediately or after a defined refresh period
5. Settings are persisted in the database

---

## Story Summary

| Feature Area | Story Count | Must Have | Should Have | Could Have |
|---|---|---|---|---|
| Authentication & User Mgmt | 7 (US-01 to US-07) | 5 | 2 | 0 |
| Idea Submission | 3 (US-08 to US-10) | 2 | 1 | 0 |
| Campaign Management | 3 (US-11 to US-13) | 3 | 0 | 0 |
| Evaluation & Scoring | 3 (US-14 to US-16) | 2 | 1 | 0 |
| Commenting & Feedback | 2 (US-17 to US-18) | 0 | 2 | 0 |
| Dashboards & Leaderboards | 2 (US-19 to US-20) | 2 | 0 | 0 |
| Analytics | 2 (US-21 to US-22) | 0 | 1 | 1 |
| Recognition System | 4 (US-23 to US-26) | 2 | 1 | 1 |
| Admin Configuration | 2 (US-27 to US-28) | 1 | 0 | 1 |
| **Total** | **28** | **17** | **8** | **3** |
