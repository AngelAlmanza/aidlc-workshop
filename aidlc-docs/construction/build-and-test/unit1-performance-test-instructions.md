# Performance Test Instructions — Unit 1: Auth, Users, Admin

## Performance Targets (from NFR Requirements)

| Endpoint | Target |
|---|---|
| POST /auth/login (success) | < 300ms |
| POST /auth/login (failure) | < 300ms |
| POST /auth/logout | < 100ms |
| POST /auth/change-password | < 400ms |
| GET /users (paginated) | < 200ms |
| POST /users | < 300ms |
| PATCH /users/:id/deactivate | < 200ms |
| PATCH /users/:id/role | < 200ms |
| GET /users/me | < 50ms |
| GET /categories | < 100ms |
| POST /categories | < 100ms |

## Baseline Tests (Manual)

### Test 1: Login Response Time
```bash
# Measure login response time (includes bcrypt ~100ms)
time curl -s -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@carconnect.com.ec","password":"ChangeMe123!"}'
```
Expected: < 300ms total

### Test 2: Session Validation Overhead
```bash
# Measure authenticated endpoint response time
TOKEN="<your-token>"
time curl -s http://localhost:3000/api/users/me \
  -H "Authorization: Bearer $TOKEN"
```
Expected: < 50ms (user already loaded by AuthGuard)

### Test 3: Paginated User Listing
```bash
# Measure paginated query with 10+ users
TOKEN="<admin-token>"
time curl -s "http://localhost:3000/api/users?page=1&limit=10" \
  -H "Authorization: Bearer $TOKEN"
```
Expected: < 200ms

### Test 4: Rate Limiting Verification
```bash
# Send 11 requests to auth endpoint within 1 minute
for i in $(seq 1 11); do
  curl -s -o /dev/null -w "%{http_code}\n" -X POST http://localhost:3000/api/auth/login \
    -H "Content-Type: application/json" \
    -d '{"email":"test@example.com","password":"wrong"}'
done
```
Expected: First 10 return 401, 11th returns 429 (Too Many Requests)

## Notes
- Performance testing is baseline-level for < 100 users
- Load testing tools (k6, Artillery) can be added for more rigorous testing in future
- bcrypt cost factor 10 adds ~100ms per hash/compare — this is the primary latency contributor
