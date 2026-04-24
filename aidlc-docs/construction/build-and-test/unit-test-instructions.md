# Unit Test Execution — Unit 0: Database Foundation

## Run Unit Tests

### 1. Execute All Unit Tests

```bash
cd backend
npm test
```

### 2. Execute Tests with Coverage

```bash
npm run test:cov
```

### 3. Expected Results

| Test Suite | Tests | Description |
|---|---|---|
| GlobalExceptionFilter | 6 | HttpException, Prisma P2002/P2025/P2003, unknown errors, response format |
| TransformInterceptor | 3 | Response wrapping, null data, array data |
| CorrelationIdMiddleware | 4 | ID generation, header setting, next() call, uniqueness |
| HealthService | 3 | All up, degraded, empty indicators |
| HealthController | 1 | Controller delegation to service |
| PrismaService | 4 | Instantiation, type check, lifecycle methods |

- **Total tests**: 21
- **Expected**: 21 pass, 0 failures
- **Coverage target**: > 80% for `src/common/` and `src/health/`

### 4. Test Report Location

- Console output: test results printed to stdout
- Coverage report: `backend/coverage/lcov-report/index.html`

### 5. Fix Failing Tests

If tests fail:
1. Read the test output to identify the failing assertion
2. Check if the source code matches the expected behavior in the test
3. Fix the source code or update the test if the expectation was wrong
4. Rerun: `npm test -- --testPathPattern=<failing-file>`
