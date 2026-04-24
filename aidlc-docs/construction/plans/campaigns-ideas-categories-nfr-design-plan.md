# NFR Design Plan — Unit 2: Campaigns, Ideas, Categories

## Unit Scope
- CampaignsModule: Campaign CRUD, automated phase transitions via cron
- IdeasModule: Idea submission, drafts, file attachments
- FileStorageModule: Local file system storage with S3-compatible interface
- Extension of CategoriesModule (campaign-category queries)

## Execution Plan

- [x] Step 1: Design file upload pipeline pattern (Multer → validation → storage → DB record)
- [x] Step 2: Design file download streaming pattern (DB lookup → ownership check → StreamableFile)
- [x] Step 3: Design campaign phase transition cron pattern (query → validate → transition → log)
- [x] Step 4: Design idea ownership guard pattern (draft access control)
- [x] Step 5: Design campaign-category query pattern (global + campaign-specific union)
- [x] Step 6: Design filename sanitization utility
- [x] Step 7: Define logical components for Unit 2 modules (CampaignsModule, IdeasModule, FileStorageModule)
- [x] Step 8: Define module dependency graph and inter-module dependencies
- [x] Step 9: Generate NFR design artifacts (nfr-design-patterns.md, logical-components.md)

---

## Clarifying Questions

Please answer the following questions to help clarify the NFR design for Unit 2.

## Question 1
For the file upload endpoint, should file validation (MIME type, size) happen inside a Multer fileFilter callback (rejects before file is fully written to temp), or after Multer finishes writing the temp file (allows inspecting the full file)?

A) Multer fileFilter callback — reject early, less disk I/O for invalid files
B) After Multer writes temp file — allows full file inspection but uses more disk I/O
C) Both — Multer rejects obviously wrong MIME types, then application validates further after write
D) Other (please describe after [Answer]: tag below)

[Answer]: A

## Question 2
Should the campaign phase transition cron wrap all transitions in a single database transaction, or process each campaign in its own transaction?

A) Single transaction for all campaigns (atomic — all succeed or all rollback)
B) Per-campaign transaction (one failure doesn't block others — more resilient)
C) Other (please describe after [Answer]: tag below)

[Answer]: A

## Question 3
When an employee tries to view or edit a draft that belongs to another user, should the API return 403 Forbidden (reveals the draft exists) or 404 Not Found (hides existence)?

A) 404 Not Found — hide the existence of other users' drafts
B) 403 Forbidden — explicit access denied
C) Other (please describe after [Answer]: tag below)

[Answer]: B

## Question 4
Should the FileStorageModule expose a dedicated DELETE /files/:id endpoint for removing individual files from drafts, or should file removal only happen through the draft update flow?

A) Dedicated DELETE /files/:id endpoint (simpler client integration, explicit file management)
B) File removal only through draft update (fewer endpoints, but more complex update logic)
C) Other (please describe after [Answer]: tag below)

[Answer]: A

## Question 5
For the campaign creation flow, when the admin provides categoryIds to associate with the campaign, should this update the Category.campaignId field (mutating existing categories), or create a separate join table for campaign-category associations?

A) Update Category.campaignId directly (simpler, uses existing FK — but a category can only belong to one campaign)
B) Create a CampaignCategory join table (many-to-many — a category can be shared across campaigns)
C) Other (please describe after [Answer]: tag below)

[Answer]: A

