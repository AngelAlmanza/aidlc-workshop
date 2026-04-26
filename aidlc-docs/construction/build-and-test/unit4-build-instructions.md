# Build Instructions — Unit 4: Frontend — UI Design and Layout

## Prerequisites
- Node.js 18+ and npm 9+
- No backend or database required (Unit 4 uses mock data)

## Build Steps

### 1. Install Dependencies
```bash
cd frontend
npm install
```

### 2. Configure Environment
```bash
cp .env.example .env
# No changes needed — env vars are unused in Unit 4 (mock data)
```

### 3. Start Development Server
```bash
npm run dev
# Starts Vite dev server on http://localhost:3000
```

### 4. Production Build
```bash
npm run build
# Runs TypeScript check + Vite production build
# Output: frontend/dist/
```

### 5. Preview Production Build
```bash
npm run preview
# Serves the production build locally for verification
```

### 6. Verify Build Success
- **Expected Output**: `vite build` completes with no errors
- **Build Artifacts**: `frontend/dist/index.html`, `frontend/dist/assets/*.js`, `frontend/dist/assets/*.css`
- **No source maps**: Verify no `.map` files in `dist/assets/`

## Troubleshooting

### Build Fails with TypeScript Errors
- **Cause**: Type mismatches or missing imports
- **Solution**: Run `npx tsc --noEmit` to see all type errors, fix them, then rebuild

### Build Fails with Module Not Found
- **Cause**: Missing dependency or incorrect import path
- **Solution**: Verify `npm install` completed successfully, check `@/` alias paths match `src/` structure

### Vite Dev Server Port Conflict
- **Cause**: Port 3000 already in use
- **Solution**: Stop the other process or change port in `vite.config.ts`
