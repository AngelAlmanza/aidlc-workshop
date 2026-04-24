# Build Instructions — Unit 2: Campaigns, Ideas, Categories

## Prerequisites
- Node.js 20 LTS
- Docker & Docker Compose (PostgreSQL running)
- Unit 0 + Unit 1 fully built and migrated
- `.env` file with Unit 2 variables added

## Build Steps

### 1. Update Environment Variables
Add the following to your `.env` file (if not already present):
```env
UPLOAD_DIR=./uploads
MAX_FILE_SIZE_MB=10
MAX_FILES_PER_IDEA=10
CAMPAIGN_TRANSITION_CRON=*/5 * * * *
```

### 2. Install Dependencies
```bash
cd backend
npm install
```
This installs `multer` and `@types/multer` added in Unit 2.

### 3. Generate Prisma Client
```bash
npx prisma generate
```

### 4. Run Database Migration
```bash
npx prisma migrate dev --name add-campaign-max-ideas-per-employee
```
This adds `maxIdeasPerEmployee` column (Int, default: 1) to the Campaign table.

### 5. Build Application
```bash
npm run build
```

### 6. Verify Build Success
- **Expected Output**: `nest build` completes with no errors
- **Build Artifacts**: `dist/` directory with compiled JavaScript
- **New Modules**: CampaignsModule, IdeasModule, FileStorageModule registered in AppModule

### 7. Start Development Server
```bash
npm run start:dev
```
- FileStorageModule creates `uploads/` directory on startup
- Campaign cron job starts (every 5 minutes)
- Swagger available at `http://localhost:3000/api` with Campaigns, Ideas, Files tags

## Troubleshooting

### Migration Fails
- **Cause**: Database not running or previous migrations not applied
- **Solution**: `docker compose up -d` then `npx prisma migrate dev`

### Multer Type Errors
- **Cause**: `@types/multer` not installed
- **Solution**: `npm install -D @types/multer`

### uploads/ Directory Permission Error
- **Cause**: Insufficient write permissions
- **Solution**: Check directory permissions or change UPLOAD_DIR in .env
