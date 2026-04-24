# Tech Stack Decisions — Unit 2: Campaigns, Ideas, Categories

## New Dependencies

| Technology | Version | Usage in Unit 2 | Rationale |
|---|---|---|---|
| multer (via @nestjs/platform-express) | Built-in | File upload processing (multipart/form-data) | Already included in NestJS platform-express — no new package |
| uuid (or crypto.randomUUID) | Node.js built-in | UUID prefix for uploaded filenames | Built-in Node.js 19+, no external dependency needed |
| fs/promises | Node.js built-in | Local file storage operations (read, write, rename, unlink, mkdir) | Built-in, async/await compatible |
| path | Node.js built-in | Safe path construction for file storage | Built-in, prevents path traversal |

**Note**: No new npm packages required for Unit 2. All functionality uses NestJS built-ins and Node.js standard library.

## Inherited Dependencies (from Unit 0 and Unit 1)

| Technology | Version | Usage in Unit 2 |
|---|---|---|
| @nestjs/schedule | ^4.x | Campaign phase transition cron job |
| class-validator | ^0.14 | DTO validation for all Unit 2 DTOs |
| class-transformer | ^0.5 | DTO transformation |
| nestjs-pino | ^4.x | Structured logging for campaign/idea/file events |
| Prisma Client | ^6.x | Database operations for campaigns, ideas, files |

---

## File Upload Configuration

| Setting | Value | Rationale |
|---|---|---|
| Multer storage | Disk storage (temp directory) | Q1: B — safer for larger files, avoids RAM pressure |
| Temp directory | OS default (`os.tmpdir()`) | Cross-platform, auto-cleaned by OS |
| Final storage | `./uploads/{ideaId}/{uuid}-{filename}` | Organized by idea, UUID prevents collisions |
| Max file size | 10 MB (10,485,760 bytes) | Multer `limits.fileSize` config |
| Max files per idea | 10 | Application-level count check |
| Allowed MIME types | image/png, image/jpeg, image/gif, application/pdf, application/vnd.openxmlformats-officedocument.wordprocessingml.document, application/vnd.openxmlformats-officedocument.spreadsheetml.sheet | Application-level validation |
| Filename sanitization | Strip path separators (`/`, `\`), null bytes, control characters | Prevent path traversal attacks |

### Multer Configuration Pattern
```typescript
MulterModule.register({
  storage: diskStorage({
    destination: os.tmpdir(),
    filename: (req, file, cb) => {
      const uuid = crypto.randomUUID();
      const sanitized = sanitizeFilename(file.originalname);
      cb(null, `${uuid}-${sanitized}`);
    },
  }),
  limits: { fileSize: 10 * 1024 * 1024 }, // 10 MB
  fileFilter: (req, file, cb) => {
    if (ALLOWED_MIME_TYPES.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new BadRequestException('File type not allowed'), false);
    }
  },
});
```

---

## File Download Configuration

| Setting | Value | Rationale |
|---|---|---|
| Serving strategy | NestJS StreamableFile | Q4: A — simpler, no reverse proxy needed |
| Memory usage | Constant (streaming, no buffering) | Safe for large files |
| Content-Type | Set from File.mimeType record | Correct browser handling |
| Content-Disposition | `attachment; filename="{originalFilename}"` | Triggers download with original name |

---

## Campaign Cron Configuration

| Setting | Value | Rationale |
|---|---|---|
| Cron expression | `*/5 * * * *` (every 5 minutes) | Q7 from functional design: B |
| Distributed lock | None (single-instance) | Q2: A — local dev, one NestJS process |
| Logging | Every run (including no-op) | Q6: A — easier to verify cron is running |
| Error handling | Per-campaign try/catch, continue on failure | Resilient — one failure doesn't block others |
| Transition limit | One transition per campaign per run | Ensures all phase history entries are created |

### Cron Environment Variable
| Variable | Type | Default | Description |
|---|---|---|---|
| CAMPAIGN_TRANSITION_CRON | string | */5 * * * * | Cron expression for phase transition check |

---

## Search Configuration

| Setting | Value | Rationale |
|---|---|---|
| Search strategy | ILIKE pattern matching | Q5: A — sufficient for < 1000 ideas |
| Prisma mode | `contains` with `mode: 'insensitive'` | Translates to ILIKE in PostgreSQL |
| Fields searched | Idea title only | Simple, focused search |
| Index | None needed | Sequential scan acceptable at this scale |
| Future path | PostgreSQL GIN index or full-text search | When idea count exceeds 1000 |

---

## Local File Storage Configuration

| Setting | Value | Rationale |
|---|---|---|
| Storage directory | `./uploads/` (relative to backend root) | Simple, git-ignored |
| Disk space limit | None (application-level) | Q3: A — rely on OS monitoring + per-file/per-idea limits |
| Directory creation | On module init (`mkdirSync` recursive) | Ensures directory exists before first upload |
| Cleanup strategy | Delete file on File record deletion | Application-level cleanup |
| Orphan handling | Log warning, no auto-cleanup | Acceptable for local dev |

---

## Environment Variables (Unit 2 Additions)

| Variable | Type | Default | Description |
|---|---|---|---|
| UPLOAD_DIR | string | ./uploads | Local file storage directory |
| MAX_FILE_SIZE_MB | number | 10 | Maximum file size in MB |
| MAX_FILES_PER_IDEA | number | 10 | Maximum files per idea |
| CAMPAIGN_TRANSITION_CRON | string | */5 * * * * | Cron expression for phase transition check |

These extend the Unit 0 and Unit 1 environment variable schemas. All existing variables remain unchanged.

---

## Module Structure (Unit 2)

```
backend/src/
  campaigns/
    campaigns.module.ts
    campaigns.controller.ts
    campaigns.service.ts
    dto/
      create-campaign.dto.ts
      campaign-filter.dto.ts
  ideas/
    ideas.module.ts
    ideas.controller.ts
    ideas.service.ts
    dto/
      create-idea.dto.ts
      draft-idea.dto.ts
      update-draft.dto.ts
      idea-filter.dto.ts
  file-storage/
    file-storage.module.ts
    file-storage.controller.ts
    file-storage.service.ts
    file-storage.config.ts        # Multer config, MIME types, sanitization
```

**Note**: CategoriesModule already exists from Unit 1. Unit 2 extends its usage (campaign-category queries) but does not modify the module itself.

---

## Prisma Migration (Unit 2)

### Schema Addition
```prisma
model Campaign {
  // ... existing fields ...
  maxIdeasPerEmployee Int @default(1)
}
```

### Migration Command
```bash
npx prisma migrate dev --name add-campaign-max-ideas
```

This adds the `maxIdeasPerEmployee` column with default value 1 to existing Campaign rows.
