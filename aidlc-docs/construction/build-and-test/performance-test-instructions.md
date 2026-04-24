# Performance Test Instructions — Unit 0: Database Foundation

## Purpose
Validate baseline performance of the database layer and health endpoint against NFR-01 targets.

## Performance Requirements (from NFR-01)

| Metric | Target |
|---|---|
| API response time (CRUD) | < 500ms |
| Page load time (dashboard) | < 2 seconds |
| Concurrent users | Up to 100 |
| Database query (indexed) | < 50ms |

## Unit 0 Scope
Unit 0 only has the health endpoint. Performance testing at this stage establishes a baseline. Full performance testing occurs after all units are complete.

## Baseline Tests

### Test 1: Health Endpoint Response Time

```bash
# Start the application
cd backend
npm run start:dev

# Single request baseline (using curl)
curl -w "\nTotal time: %{time_total}s\n" http://localhost:3000/health
```

**Expected**: Total time < 100ms (health check is a simple SELECT 1).

### Test 2: Health Endpoint Under Concurrent Load

If `k6` or `ab` (Apache Bench) is available:

```bash
# Using Apache Bench — 100 requests, 10 concurrent
ab -n 100 -c 10 http://localhost:3000/health
```

Or with `k6`:

```javascript
// k6-health.js
import http from 'k6/http';
import { check } from 'k6';

export const options = {
  vus: 10,
  duration: '30s',
};

export default function () {
  const res = http.get('http://localhost:3000/health');
  check(res, {
    'status is 200': (r) => r.status === 200,
    'response time < 500ms': (r) => r.timings.duration < 500,
  });
}
```

```bash
k6 run k6-health.js
```

**Expected**:
- 95th percentile response time < 200ms
- 0% error rate
- All requests return status 200

### Test 3: Database Query Performance

```bash
# Connect to PostgreSQL and run a simple query
docker exec -it ideation-portal-db psql -U ideation_user -d ideation_portal -c "EXPLAIN ANALYZE SELECT 1;"
```

**Expected**: Execution time < 1ms for trivial query.

## Notes
- Full performance testing (dashboard load, concurrent evaluations, leaderboard updates) will be conducted after Units 1–5 are complete
- These baseline tests confirm the infrastructure is responsive and the health check pattern works under load
- Rate limiting (100 req/min) may affect high-concurrency tests — use `@SkipThrottle()` on health endpoint (already applied)
