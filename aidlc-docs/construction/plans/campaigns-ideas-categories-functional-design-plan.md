# Functional Design Plan — Unit 2: Campaigns, Ideas, Categories

## Unit Scope
- **CampaignsModule**: Campaign CRUD, automated phase transitions via @nestjs/schedule cron
- **IdeasModule**: Idea submission, drafts, file attachments
- **CategoriesModule**: Already implemented in Unit 1 (global CRUD) — Unit 2 extends with campaign-specific behavior
- **FileStorageModule**: S3 upload/download, presigned URLs, file validation

## Assigned Stories
- US-08: Submit an Idea (Must Have)
- US-09: Save Idea as Draft (Must Have)
- US-10: Attach Files to Idea (Should Have)
- US-11: Create Campaign (Must Have)
- US-12: Manage Campaign Lifecycle (Must Have)
- US-13: View Active Campaigns (Must Have)

## Execution Plan

- [x] Step 1: Define DTOs for CampaignsModule (CreateCampaignDto, CampaignFilterDto)
- [x] Step 2: Define business rules for campaign creation, validation, and lifecycle
- [x] Step 3: Define campaign phase transition logic (cron-based automatic transitions)
- [x] Step 4: Define DTOs for IdeasModule (CreateIdeaDto, DraftIdeaDto, IdeaFilterDto)
- [x] Step 5: Define business rules for idea submission, draft management, and immutability
- [x] Step 6: Define DTOs and business rules for FileStorageModule (upload, validation, presigned URLs)
- [x] Step 7: Define campaign-category association rules
- [x] Step 8: Define route protection matrix for Unit 2 endpoints
- [x] Step 9: Define business logic flows (algorithms) for all operations
- [x] Step 10: Generate functional design artifacts (domain-entities.md, business-rules.md, business-logic-model.md)

---

## Clarifying Questions

Please answer the following questions to help clarify the functional design for Unit 2.

## Question 1
When an admin creates a campaign, should the system validate that the Active start date is at least a minimum time in the future (e.g., 1 hour, 24 hours), or can it be any future timestamp?

A) Any future timestamp (even 1 minute from now)
B) At least 1 hour in the future
C) At least 24 hours in the future
D) Other (please describe after [Answer]: tag below)

[Answer]: A

## Question 2
Can an employee submit multiple ideas to the same campaign, or is it limited to one idea per employee per campaign?

A) Unlimited ideas per employee per campaign
B) One idea per employee per campaign
C) Configurable limit per campaign (admin sets max ideas per employee)
D) Other (please describe after [Answer]: tag below)

[Answer]: C

## Question 3
When an employee edits a draft idea, which fields can be changed? Can the campaign and category be changed, or only the content fields (title, description, impact, approach)?

A) All fields can be changed (including campaign and category)
B) Only content fields (title, description, expected impact, implementation approach)
C) All fields except campaign (category can be changed)
D) Other (please describe after [Answer]: tag below)

[Answer]: A

## Question 4
For file storage in this version, should we use actual AWS S3 or a local file system strategy for development?

A) Local file system storage (uploads/ directory) with S3-compatible interface for later migration
B) MinIO container in Docker Compose (S3-compatible local storage)
C) Direct AWS S3 from the start (requires AWS credentials in .env)
D) Other (please describe after [Answer]: tag below)

[Answer]: A

## Question 5
How should campaign-category association work? The Category model already has an optional campaignId FK. Should campaigns define which categories are available for idea submission?

A) No association — all active global categories are available for all campaigns
B) Admin selects specific categories when creating a campaign (many-to-many relationship)
C) Keep the existing optional campaignId FK — admin can create campaign-specific categories, but global categories are always available too
D) Other (please describe after [Answer]: tag below)

[Answer]: C

## Question 6
Who can see which ideas? Should panel members and admins see all ideas (including drafts from other users), or only submitted ideas?

A) Everyone sees only submitted ideas; drafts are private to the submitter
B) Admins can see all ideas including drafts; panel members see only submitted ideas
C) Admins and panel members see all ideas including drafts
D) Other (please describe after [Answer]: tag below)

[Answer]: A

## Question 7
How frequently should the campaign phase transition cron job run to check for scheduled transitions?

A) Every minute (most responsive, slightly more DB load)
B) Every 5 minutes (good balance)
C) Every 15 minutes (lower load, less responsive)
D) Every hour (minimal load, transitions may be delayed up to 1 hour)
E) Other (please describe after [Answer]: tag below)

[Answer]: B

## Question 8
What file upload constraints should be enforced for idea attachments?

A) Max 5 MB per file, max 3 files per idea, allowed types: PNG, JPG, PDF, DOCX
B) Max 10 MB per file, max 5 files per idea, allowed types: PNG, JPG, PDF, DOCX
C) Max 10 MB per file, max 10 files per idea, allowed types: PNG, JPG, GIF, PDF, DOCX, XLSX
D) Other (please describe after [Answer]: tag below)

[Answer]: C
