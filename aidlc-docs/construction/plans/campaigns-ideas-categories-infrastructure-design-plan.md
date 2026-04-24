# Infrastructure Design Plan — Unit 2: Campaigns, Ideas, Categories

## Unit Scope
- CampaignsModule: Campaign CRUD, automated phase transitions via cron
- IdeasModule: Idea submission, drafts, file attachments
- FileStorageModule: Local file system storage with S3-compatible interface
- Prisma migration: Campaign.maxIdeasPerEmployee

## Context
Unit 1 deferred all production AWS infrastructure (ECS, ALB, ECR, ACM, CloudWatch, Secrets Manager). The application runs locally using Docker Compose (PostgreSQL) + NestJS dev server. Unit 2 follows the same local-only pattern, adding local file storage.

## Execution Plan

- [x] Step 1: Define local file storage infrastructure (uploads/ directory, .gitignore, permissions)
- [x] Step 2: Update Docker Compose configuration (if needed for file storage volume)
- [x] Step 3: Update .env.example with Unit 2 environment variables
- [x] Step 4: Define Prisma migration strategy for Campaign.maxIdeasPerEmployee
- [x] Step 5: Update local development startup sequence
- [x] Step 6: Define deferred production infrastructure (S3 bucket, CDK stack)
- [x] Step 7: Map API endpoint additions for Unit 2
- [x] Step 8: Generate infrastructure design artifacts (infrastructure-design.md, deployment-architecture.md)

---

## Clarifying Questions

Please answer the following questions to help clarify the infrastructure design for Unit 2.

## Question 1
Should the local uploads/ directory be mounted as a Docker volume (persists across container restarts) if we later containerize the NestJS app, or is it fine to keep it as a host directory only?

A) Host directory only — NestJS runs on host, uploads/ is a regular directory (simplest for now)
B) Add a Docker Compose volume mapping for uploads/ — ready for containerized NestJS
C) Other (please describe after [Answer]: tag below)

[Answer]: A

## Question 2
For the deferred production file storage, should we document the target as a dedicated S3 bucket with a new CDK stack, or defer all S3 planning entirely?

A) Document target S3 architecture (bucket name, encryption, lifecycle rules) but don't create CDK stack yet
B) Defer all S3 planning entirely — just note "local storage, S3 migration later"
C) Other (please describe after [Answer]: tag below)

[Answer]: B

## Question 3
Should the Swagger/OpenAPI documentation be updated to include file upload endpoints with multipart/form-data schema, or is that deferred to a later unit?

A) Update Swagger now — include file upload schema with @ApiConsumes('multipart/form-data') and @ApiBody decorators
B) Defer Swagger file upload documentation — basic endpoint listing is sufficient
C) Other (please describe after [Answer]: tag below)

[Answer]: A

