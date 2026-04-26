# Performance Test Instructions — Unit 4: Frontend — UI Design and Layout

## Overview
No formal performance testing for Unit 4. The frontend uses mock data with no API calls, so performance is determined by client-side rendering speed only.

## Baseline Verification

### Vite Dev Server
- HMR (Hot Module Replacement) should update in < 500ms
- Initial page load should complete in < 3 seconds on dev server

### Production Build
```bash
cd frontend
npm run build
```
- Build should complete in < 30 seconds
- Verify bundle sizes are reasonable:
  - Main JS bundle: < 500KB (gzipped)
  - CSS bundle: < 50KB (gzipped)
  - Vendor chunk (React, Chart.js, etc.): < 300KB (gzipped)

### Bundle Analysis (Optional)
```bash
npx vite-bundle-visualizer
# Opens a treemap visualization of bundle contents
```

## Deferred to Unit 5
- Route-based code splitting (React.lazy)
- Lazy loading of Chart.js and React Quill
- Lighthouse performance audits
- Core Web Vitals measurement
