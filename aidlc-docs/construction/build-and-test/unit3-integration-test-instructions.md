# Integration Test Instructions — Unit 3: Evaluation, Dashboard, Analytics, Recognition

## Purpose
Test interactions between Unit 3 modules and dependencies on Units 0-2 (database, auth, campaigns, ideas).

## Prerequisites
- PostgreSQL running (`docker compose up -d`)
- All migrations applied (`npx prisma migrate dev`)
- Seed data applied (`npm run db:seed`)
- NestJS running (`npm run start:dev`)
- At least one campaign in EVALUATION phase with submitted ideas

## Test Data Setup
1. Login as admin, create a campaign with future dates
2. Register 2 employees and 2 panel members
3. Login as employees, submit ideas to the campaign
4. Manually advance campaign to EVALUATION phase (or wait for cron)

## Integration Test Scenarios

### Scenario 1: Evaluation Submission Flow
1. Login as Panel Member
2. `GET /ideas?campaignId={id}` — verify submitted ideas are listed
3. `POST /evaluations` with `{ ideaId, feasibility: "HIGH", impact: "MEDIUM", innovation: "LOW" }`
4. Verify 201 response with evaluation data
5. `POST /evaluations` with same ideaId — verify 409 Conflict (duplicate)
6. `POST /evaluations` with own idea — verify 403 Forbidden

### Scenario 2: Score Aggregation & Visibility
1. Submit evaluations from 2 different panel members for the same idea
2. `GET /evaluations/idea/{ideaId}` as Panel Member — verify aggregated scores visible
3. `GET /evaluations/idea/{ideaId}` as Employee — verify scores are null (campaign in EVALUATION)
4. `GET /evaluations/idea/{ideaId}/breakdown` as Admin — verify per-evaluator detail with names

### Scenario 3: Comment CRUD & Moderation
1. `POST /comments` with `{ ideaId, content: "Great idea!" }` as Employee — verify 201
2. `POST /comments` with empty content — verify 400
3. `GET /comments/idea/{ideaId}` — verify comments listed chronologically
4. `DELETE /comments/{id}` as Admin — verify 204
5. `DELETE /comments/{id}` as Employee — verify 403 (admin only)

### Scenario 4: Dashboard Role-Based Access
1. `GET /dashboard/campaign/{id}` as Admin — verify scores visible during EVALUATION
2. `GET /dashboard/campaign/{id}` as Employee — verify scores are null during EVALUATION
3. `GET /dashboard/campaign/{id}` for DRAFT campaign — verify 400

### Scenario 5: Leaderboard Sorting & Access Control
1. `GET /dashboard/leaderboard/{id}` as Admin — verify ranked list
2. `GET /dashboard/leaderboard/{id}?sortBy=feasibility` — verify sorted by feasibility
3. `GET /dashboard/leaderboard/{id}` as Employee during EVALUATION — verify 400
4. Verify top 3 ideas have `isTopThree: true`

### Scenario 6: WebSocket Real-Time Updates
1. Connect to `ws://localhost:3000/dashboard?token={bearerToken}`
2. Emit `joinCampaign` with `{ campaignId }`
3. Submit a new evaluation via REST API
4. Verify `dashboardUpdate` event received on WebSocket
5. Verify `leaderboardUpdate` event received on WebSocket
6. Connect with invalid token — verify disconnect with error

### Scenario 7: Analytics & CSV Export
1. `GET /analytics/campaign/{id}` as Admin — verify analytics data with distribution
2. `GET /analytics/campaign/{id}` as Employee — verify 403
3. Advance campaign to CLOSED phase
4. `GET /analytics/campaign/{id}/export` as Admin — verify CSV download
5. Open CSV in Excel — verify UTF-8 BOM, correct headers, data

### Scenario 8: Recognition on Campaign Close
1. Advance campaign to CLOSED phase (wait for cron or manually trigger)
2. Verify recognition records created in database (check logs for `RECOGNITION_CREATED`)
3. `GET /recognition` — verify recognition wall shows top 3
4. `GET /recognition/campaign/{id}` — verify campaign-specific recognition
5. `GET /recognition/{id}/certificate-data` — verify certificate data with organization name
6. Verify console logs show mock email notifications (`EMAIL_MOCK` events)

### Scenario 9: Recognition Idempotency
1. After campaign closes and recognition is created
2. Restart the application (cron re-runs)
3. Verify no duplicate recognition records (check logs for `RECOGNITION_SKIP`)

## Cleanup
```bash
# Reset database if needed
npx prisma migrate reset
npm run db:seed
```
