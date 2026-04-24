# Unit Test Execution — Unit 2: Campaigns, Ideas, Categories

## Test Suites

| Suite | File | Tests | Coverage Focus |
|---|---|---|---|
| CampaignsService | campaigns.service.spec.ts | ~6 | Creation, date validation, cron transitions, campaign active check |
| CampaignsController | campaigns.controller.spec.ts | ~4 | Endpoint routing, response wrapping |
| IdeasService | ideas.service.spec.ts | ~8 | Submit, draft ownership, limits, category validation, incomplete draft |
| IdeasController | ideas.controller.spec.ts | ~5 | Endpoint routing, response wrapping |
| FileStorageService | file-storage.service.spec.ts | ~7 | Upload pipeline, download, delete, ownership, status checks |
| FileStorageController | file-storage.controller.spec.ts | ~4 | Endpoint routing, StreamableFile, multipart |
| sanitizeFilename | file-storage.service.spec.ts | ~6 | Path traversal, null bytes, special chars, truncation, fallback |

**Total**: ~40 tests across 6 test files

## Run Unit Tests

### Execute All Unit Tests
```bash
cd backend
npm test
```

### Execute Unit 2 Tests Only
```bash
npm test -- --testPathPattern="(campaigns|ideas|file-storage)"
```

### Execute with Coverage
```bash
npm run test:cov
```

### Expected Results
- All ~40 Unit 2 tests pass
- 0 failures
- Coverage target: > 80% for service files
- Test report: console output + `coverage/` directory

## Key Test Scenarios

### CampaignsService
- Campaign creation with valid future dates
- Rejection of past dates
- Rejection of out-of-order dates
- Campaign not found (404)
- Campaign not active (400)
- Cron no-op when no transitions needed
- Cron atomic transaction for transitions

### IdeasService
- Idea submission with valid campaign/category
- Rejection when idea limit reached
- Draft ownership validation (owner, non-owner, submitted)
- Incomplete draft submission rejection
- Forbidden access to other users' drafts
- Category-for-campaign validation

### FileStorageService
- Upload rejection: idea not found, not owner, not draft, max files
- Download rejection: file not found, non-owner draft file
- Delete rejection: not owner, submitted idea
- Filename sanitization: path traversal, null bytes, special chars, truncation, empty fallback
