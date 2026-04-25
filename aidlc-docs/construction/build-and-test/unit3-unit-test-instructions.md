# Unit Test Execution — Unit 3: Evaluation, Dashboard, Analytics, Recognition

## Test Suites (9 files, ~45 tests)

| Suite | File | Tests | Coverage Focus |
|---|---|---|---|
| SessionValidationService | `auth/session-validation.service.spec.ts` | 5 | Token validation, expired session, inactive user |
| EvaluationsService | `evaluations/evaluations.service.spec.ts` | 8 | Score mapping, duplicate check, own-idea, phase validation, aggregation, role visibility |
| EvaluationsController | `evaluations/evaluations.controller.spec.ts` | 3 | Endpoint routing, guards, response format |
| CommentsService | `comments/comments.service.spec.ts` | 5 | Create, whitespace rejection, list ordering, delete with logging |
| CommentsController | `comments/comments.controller.spec.ts` | 3 | Endpoint routing, guards |
| DashboardService | `dashboard/dashboard.service.spec.ts` | 4 | Aggregation, role-based filtering, leaderboard sorting, tie-breaking |
| DashboardGateway | `dashboard/dashboard.gateway.spec.ts` | 5 | Connection auth, invalid token disconnect, role-based room join |
| AnalyticsService | `analytics/analytics.service.spec.ts` | 5 | Analytics aggregation, score distribution, CSV BOM, CSV escaping, slug |
| RecognitionService | `recognition/recognition.service.spec.ts` | 5 | Idempotency skip, no-ideas skip, top-3 creation, fewer-than-3, certificate data |

## Run Unit Tests

### Run All Unit Tests
```bash
cd backend
npm test
```

### Run Only Unit 3 Tests
```bash
npx jest --testPathPattern="(evaluations|comments|dashboard|analytics|recognition|session-validation)" --verbose
```

### Run Individual Suite
```bash
npx jest --testPathPattern="evaluations.service.spec" --verbose
npx jest --testPathPattern="dashboard.gateway.spec" --verbose
npx jest --testPathPattern="recognition.service.spec" --verbose
```

### Run with Coverage
```bash
npx jest --coverage --testPathPattern="(evaluations|comments|dashboard|analytics|recognition|session-validation)"
```

## Expected Results
- All ~45 tests pass
- Coverage target: > 80% for all Unit 3 services
- No console errors or unhandled promise rejections

## Key Test Scenarios

### Score Mapping Verification
- LOW → 1, MEDIUM → 2, HIGH → 3
- Composite = (avgF + avgI + avgN) / 3, rounded to 2 decimals

### Role-Based Visibility
- Employee sees null scores during EVALUATION phase
- Admin/Panel Member sees scores during EVALUATION and CLOSED
- Employee sees scores during CLOSED phase

### Tie-Breaking
- Primary: compositeScore DESC
- Secondary: evaluationCount DESC
- Tertiary: createdAt ASC (earlier submission wins)

### Idempotency
- Recognition creation skips if records already exist for campaign
- No duplicate recognition records created on re-run
