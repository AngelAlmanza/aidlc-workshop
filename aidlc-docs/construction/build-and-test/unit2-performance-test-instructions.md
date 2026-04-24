# Performance Test Instructions — Unit 2: Campaigns, Ideas, Categories

## Purpose
Validate Unit 2 endpoint response times meet targets defined in NFR requirements.

## Performance Targets

| Endpoint | Target | Notes |
|---|---|---|
| POST /campaigns | < 200ms | Campaign creation |
| GET /campaigns | < 200ms | Paginated listing |
| GET /campaigns/:id | < 100ms | Single campaign |
| POST /ideas | < 200ms | Idea submission |
| POST /ideas/draft | < 200ms | Draft save |
| PUT /ideas/:id/draft | < 200ms | Draft update |
| POST /ideas/:id/submit | < 200ms | Draft submission |
| GET /ideas | < 200ms | Paginated listing with ILIKE |
| GET /ideas/my | < 200ms | Employee's ideas |
| GET /ideas/:id | < 150ms | Idea detail |
| POST /files/upload | < 2000ms | 10 MB file upload |
| GET /files/:id | < 500ms | File download (streaming) |
| DELETE /files/:id | < 200ms | File deletion |
| Cron (transitions) | < 5000ms | Batch for 100 campaigns |

## Baseline Tests

### Test 1: Campaign Listing Performance
```bash
# Create 50 campaigns, then measure listing time
time curl -s http://localhost:3000/campaigns?page=1&limit=10 \
  -H "Authorization: Bearer <token>" > /dev/null
```
**Target**: < 200ms

### Test 2: Idea Listing with Search
```bash
# Create 100 ideas, then measure search time
time curl -s "http://localhost:3000/ideas?search=innovation&page=1&limit=10" \
  -H "Authorization: Bearer <token>" > /dev/null
```
**Target**: < 200ms (ILIKE acceptable for < 1000 ideas)

### Test 3: File Upload (10 MB)
```bash
# Generate a 10 MB test file
dd if=/dev/urandom of=/tmp/test-10mb.pdf bs=1M count=10

time curl -X POST http://localhost:3000/files/upload \
  -H "Authorization: Bearer <token>" \
  -F "file=@/tmp/test-10mb.pdf" \
  -F "ideaId=<draft-idea-id>"
```
**Target**: < 2000ms

### Test 4: File Download (Streaming)
```bash
time curl -s http://localhost:3000/files/<file-id> \
  -H "Authorization: Bearer <token>" -o /dev/null
```
**Target**: < 500ms for 10 MB file

## Notes
- All tests run against local development environment
- Results are baseline measurements, not production benchmarks
- For production load testing, use tools like k6 or Artillery after deployment
