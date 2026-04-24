# NFR Requirements Plan — Unit 2: Campaigns, Ideas, Categories

## Unit Scope
- CampaignsModule: Campaign CRUD, automated phase transitions
- IdeasModule: Idea submission, drafts, file attachments
- FileStorageModule: Local file system storage with S3-compatible interface
- Extension of CategoriesModule (campaign-specific categories)

## Execution Plan

- [x] Step 1: Assess security requirements for Unit 2 endpoints (file upload, campaign management, idea submission)
- [x] Step 2: Define performance targets for all Unit 2 endpoints
- [x] Step 3: Define reliability requirements (cron resilience, file storage error handling)
- [x] Step 4: Define file upload security constraints (MIME validation, path traversal prevention, storage limits)
- [x] Step 5: Assess tech stack additions (Multer, local file storage, cron configuration)
- [x] Step 6: Map SECURITY rules compliance for Unit 2
- [x] Step 7: Generate NFR requirements artifacts (nfr-requirements.md, tech-stack-decisions.md)

---

## Clarifying Questions

Please answer the following questions to help clarify the NFR requirements for Unit 2.

## Question 1
For file upload processing, should Multer store temporary files in memory or on disk before moving them to the final uploads/ directory?

A) Memory storage (faster, but limits max file size by available RAM — fine for 10 MB limit)
B) Disk storage in a temp directory, then move to final location (safer for larger files, more I/O)
C) Other (please describe after [Answer]: tag below)

[Answer]: B

## Question 2
Should the campaign phase transition cron job use a distributed lock (e.g., database advisory lock) to prevent duplicate transitions if multiple instances run simultaneously, or is single-instance sufficient?

A) Single-instance only — no lock needed (local dev, one NestJS process)
B) Database advisory lock — safe for future multi-instance deployment
C) Other (please describe after [Answer]: tag below)

[Answer]: A

## Question 3
For the local file storage, should the uploads/ directory have a total disk space limit enforced by the application, or rely on OS-level disk monitoring?

A) No application-level disk limit — rely on OS monitoring and per-file/per-idea limits only
B) Application-level total storage limit (e.g., 1 GB, 5 GB) with a check before each upload
C) Other (please describe after [Answer]: tag below)

[Answer]: A

## Question 4
Should file downloads be served directly by NestJS (streaming the file through the Node.js process), or should we generate a static file URL that a reverse proxy (e.g., Nginx) can serve?

A) NestJS streams the file directly (simpler, no extra infrastructure needed)
B) Generate a static URL served by a reverse proxy (better performance, requires Nginx setup)
C) Other (please describe after [Answer]: tag below)

[Answer]: A

## Question 5
For idea listing endpoints, should we add full-text search on idea title and description, or is simple ILIKE pattern matching sufficient for this version?

A) Simple ILIKE pattern matching (sufficient for < 1000 ideas)
B) PostgreSQL full-text search (tsvector/tsquery — better relevance, slightly more complex)
C) Other (please describe after [Answer]: tag below)

[Answer]: A

## Question 6
Should the cron job log every run (even when no transitions are needed), or only log when a transition actually occurs?

A) Log every run with "no transitions needed" message (easier to verify cron is running)
B) Log only when transitions occur (less noise in logs)
C) Other (please describe after [Answer]: tag below)

[Answer]: A
