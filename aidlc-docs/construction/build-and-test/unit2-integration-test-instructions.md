# Integration Test Instructions — Unit 2: Campaigns, Ideas, Categories

## Purpose
Test interactions between Unit 2 modules and with Unit 1 (auth/users/categories) to ensure end-to-end flows work correctly.

## Setup

### 1. Start Services
```bash
docker compose up -d          # PostgreSQL
npx prisma migrate dev        # All migrations
npm run db:seed               # Seed admin
npm run start:dev             # NestJS server
```

### 2. Obtain Auth Token
```bash
# Login as admin
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@carconnect.com.ec","password":"<admin-password>"}'
# Save token from response
```

### 3. Create Test Users
```bash
# Create employee
curl -X POST http://localhost:3000/users \
  -H "Authorization: Bearer <admin-token>" \
  -H "Content-Type: application/json" \
  -d '{"name":"Test Employee","email":"employee@test.com","role":"EMPLOYEE"}'

# Login as employee (after password change)
```

---

## Test Scenarios

### Scenario 1: Campaign Creation + Category Association
1. Admin creates 2 categories (via Unit 1 endpoints)
2. Admin creates a campaign with `categoryIds` referencing both categories
3. Verify campaign is in DRAFT phase
4. Verify categories have `campaignId` set
5. GET /campaigns/:id returns campaign with associated categories

### Scenario 2: Campaign Phase Transition (Cron)
1. Admin creates a campaign with `activeStartDate` = 1 minute from now
2. Wait for cron to run (up to 5 minutes)
3. GET /campaigns/:id — verify phase changed to ACTIVE
4. Verify CampaignPhaseHistory record created

### Scenario 3: Idea Submission Flow
1. Admin creates a campaign (set dates so it's ACTIVE now or wait for transition)
2. Employee submits an idea to the active campaign
3. Verify idea status = SUBMITTED
4. Verify idea appears in GET /ideas listing
5. Verify idea appears in GET /ideas/my for the employee

### Scenario 4: Draft Lifecycle
1. Employee saves a draft (partial fields)
2. Employee updates the draft (add title, description)
3. Employee changes the draft's category
4. Employee submits the draft
5. Verify status changed to SUBMITTED
6. Verify draft is no longer editable (PUT returns 400)

### Scenario 5: Idea Limit Enforcement
1. Admin creates a campaign with `maxIdeasPerEmployee: 2`
2. Employee submits 2 ideas
3. Employee tries to submit a 3rd idea — verify 400 error
4. Employee tries to save a 3rd draft — verify 400 error

### Scenario 6: File Upload + Download + Delete
1. Employee saves a draft idea
2. Upload a valid file (PNG, < 10 MB) to the draft
3. Verify file metadata returned
4. Download the file via GET /files/:id — verify content
5. Upload a second file
6. Delete the first file via DELETE /files/:id
7. Verify file count is 1
8. Submit the idea
9. Verify file upload to submitted idea fails (400)
10. Verify file delete from submitted idea fails (400)

### Scenario 7: File Validation Rejection
1. Employee saves a draft idea
2. Upload an invalid file type (.exe) — verify 400
3. Upload a file > 10 MB — verify 413
4. Upload 10 valid files, then try an 11th — verify 400

### Scenario 8: Draft Access Control
1. Employee A saves a draft
2. Employee B tries GET /ideas/:id on A's draft — verify 403
3. Employee B tries PUT /ideas/:id/draft on A's draft — verify 403
4. Employee B tries POST /files/upload with A's ideaId — verify 403
5. Admin tries GET /ideas/:id on A's draft — verify 403 (drafts private to owner)

### Scenario 9: Campaign-Category Availability
1. Admin creates global category (no campaignId)
2. Admin creates campaign-specific category (with campaignId)
3. Employee submits idea with global category — verify success
4. Employee submits idea with campaign-specific category — verify success
5. Employee submits idea with category from different campaign — verify 400

---

## Cleanup
```bash
# Stop services
docker compose down
# Or keep running for further testing
```
