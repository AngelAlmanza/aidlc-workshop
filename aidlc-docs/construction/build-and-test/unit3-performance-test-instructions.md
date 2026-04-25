# Performance Test Instructions — Unit 3: Evaluation, Dashboard, Analytics, Recognition

## Purpose
Validate baseline performance for Unit 3 endpoints and WebSocket under expected load.

## Performance Targets

| Endpoint | Target | Method |
|---|---|---|
| POST /evaluations | < 200ms | Single evaluation submission |
| GET /evaluations/idea/:id | < 100ms | Aggregated scores query |
| GET /comments/idea/:id | < 100ms | Comment listing |
| GET /dashboard/campaign/:id | < 300ms | Full campaign dashboard |
| GET /dashboard/leaderboard/:id | < 300ms | Leaderboard with sorting |
| GET /analytics/campaign/:id | < 500ms | Full analytics aggregation |
| GET /analytics/campaign/:id/export | < 2s | CSV generation (1000 ideas) |
| GET /recognition | < 200ms | Recognition wall |
| WebSocket handshake + auth | < 500ms | Connection + token validation |
| WebSocket broadcast latency | < 1s | Evaluation → client update |

## Baseline Tests

### Test 1: Dashboard Response Time
```bash
# Requires: campaign in EVALUATION phase with 10+ ideas and evaluations
# Using curl with timing:
curl -w "\nTotal: %{time_total}s\n" \
  -H "Authorization: Bearer {token}" \
  http://localhost:3000/dashboard/campaign/{campaignId}
```
Expected: < 300ms

### Test 2: Leaderboard with Sorting
```bash
curl -w "\nTotal: %{time_total}s\n" \
  -H "Authorization: Bearer {token}" \
  "http://localhost:3000/dashboard/leaderboard/{campaignId}?sortBy=feasibility"
```
Expected: < 300ms

### Test 3: CSV Export
```bash
curl -w "\nTotal: %{time_total}s\n" \
  -H "Authorization: Bearer {token}" \
  -o export.csv \
  http://localhost:3000/analytics/campaign/{campaignId}/export
```
Expected: < 2s for up to 1000 ideas

### Test 4: WebSocket Connection + Broadcast
```javascript
// Using socket.io-client:
const { io } = require('socket.io-client');
const start = Date.now();
const socket = io('http://localhost:3000/dashboard', {
  query: { token: '{bearerToken}' },
});
socket.on('connect', () => {
  console.log(`Connected in ${Date.now() - start}ms`);
  socket.emit('joinCampaign', { campaignId: '{id}' });
});
socket.on('dashboardUpdate', (data) => {
  console.log(`Dashboard update received in ${Date.now() - start}ms`);
});
```
Expected: Connection < 500ms, broadcast < 1s after evaluation

## Concurrent Load Test

### WebSocket Concurrent Connections
```javascript
// Open 50 concurrent WebSocket connections
const connections = [];
for (let i = 0; i < 50; i++) {
  const socket = io('http://localhost:3000/dashboard', {
    query: { token: tokens[i] },
  });
  connections.push(socket);
}
// Verify all 50 connect successfully
// Submit an evaluation and verify all 50 receive broadcast
```
Expected: All 50 connections established, all receive broadcast within 1s

## Notes
- These are baseline tests for local development (single NestJS instance)
- Production performance testing will require dedicated load testing tools (k6, Artillery)
- Database should have representative data volume (100+ ideas, 500+ evaluations)
