# Tech Stack Decisions — Unit 4: Frontend — UI Design and Layout

## Core Dependencies

| Package | Version | Purpose | Rationale |
|---|---|---|---|
| react | ^18.x | UI library | Industry standard, component-based architecture |
| react-dom | ^18.x | React DOM renderer | Required for web React apps |
| react-router-dom | ^6.x | Client-side routing | Declarative routing, nested routes, route guards |
| typescript | ^5.x | Type safety | Strict typing across all components and props |

## Build Tooling

| Package | Version | Purpose | Rationale |
|---|---|---|---|
| vite | ^5.x | Build tool and dev server | Q2 from functional design: A — fast HMR, modern defaults |
| @vitejs/plugin-react | ^4.x | React support for Vite | JSX transform, fast refresh |

## Styling

| Package | Version | Purpose | Rationale |
|---|---|---|---|
| tailwindcss | ^3.x | Utility-first CSS framework | Q1 from functional design: A — rapid prototyping, consistent design |
| postcss | ^8.x | CSS processing | Required by Tailwind CSS |
| autoprefixer | ^10.x | Vendor prefix automation | Cross-browser compatibility |

## Form Management

| Package | Version | Purpose | Rationale |
|---|---|---|---|
| react-hook-form | ^7.x | Form state management | Q4 from functional design: D — lightweight, performant |
| @hookform/resolvers | ^3.x | Validation resolver bridge | Connects Zod schemas to React Hook Form |
| zod | ^3.x | Schema validation | Q4 from functional design: D — TypeScript-first, composable schemas |

## Charting

| Package | Version | Purpose | Rationale |
|---|---|---|---|
| chart.js | ^4.x | Chart rendering engine | Q3 from functional design: B — versatile, widely used |
| react-chartjs-2 | ^5.x | React wrapper for Chart.js | Declarative Chart.js components |

## Rich Text Editing

| Package | Version | Purpose | Rationale |
|---|---|---|---|
| react-quill | ^2.x | Rich text editor | Q7 from functional design: B — simple, popular Quill.js wrapper |

## Security

| Package | Version | Purpose | Rationale |
|---|---|---|---|
| dompurify | ^3.x | HTML sanitization | Q6 from NFR: A — sanitize React Quill output before rendering |
| @types/dompurify | ^3.x | TypeScript types for DOMPurify | Type safety for sanitization calls |

## Utilities

| Package | Version | Purpose | Rationale |
|---|---|---|---|
| react-icons | ^5.x | Icon library | Consistent icons across all features (sidebar, badges, actions) |
| clsx | ^2.x | Conditional class names | Clean Tailwind class composition |
| date-fns | ^3.x | Date formatting and manipulation | Lightweight, tree-shakeable date utilities |

## Dev Dependencies

| Package | Version | Purpose | Rationale |
|---|---|---|---|
| @types/react | ^18.x | React TypeScript types | Type safety for React APIs |
| @types/react-dom | ^18.x | React DOM TypeScript types | Type safety for DOM APIs |
| eslint | ^8.x | Code linting | Code quality enforcement |
| eslint-plugin-react-hooks | ^4.x | React hooks linting | Enforce rules of hooks |
| prettier | ^3.x | Code formatting | Consistent code style |

---

## Vite Configuration

```typescript
// vite.config.ts
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,
    proxy: {
      '/api': {
        target: 'http://localhost:4000',
        changeOrigin: true,
      },
    },
  },
  build: {
    sourcemap: false, // No source maps in production (SECURITY-09)
  },
});
```

---

## Tailwind Configuration

```javascript
// tailwind.config.js
/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#eff6ff',
          100: '#dbeafe',
          200: '#bfdbfe',
          300: '#93c5fd',
          400: '#60a5fa',
          500: '#3b82f6',
          600: '#2563eb',
          700: '#1d4ed8',
          800: '#1e40af',
          900: '#1e3a8a',
        },
        gold: '#FFD700',
        silver: '#C0C0C0',
        bronze: '#CD7F32',
      },
      width: {
        sidebar: '256px',
      },
      marginLeft: {
        sidebar: '256px',
      },
    },
  },
  plugins: [],
};
```

---

## TypeScript Configuration

```json
// tsconfig.json
{
  "compilerOptions": {
    "target": "ES2020",
    "useDefineForClassFields": true,
    "lib": ["ES2020", "DOM", "DOM.Iterable"],
    "module": "ESNext",
    "skipLibCheck": true,
    "moduleResolution": "bundler",
    "allowImportingTsExtensions": true,
    "isolatedModules": true,
    "moduleDetection": "force",
    "noEmit": true,
    "jsx": "react-jsx",
    "strict": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noFallthroughCasesInSwitch": true,
    "forceConsistentCasingInFileNames": true,
    "resolveJsonModule": true,
    "paths": {
      "@/*": ["./src/*"]
    }
  },
  "include": ["src"],
  "references": [{ "path": "./tsconfig.node.json" }]
}
```

---

## CSP Configuration Notes (for Backend Helmet)

Unit 4 requires the following CSP adjustments in the backend Helmet configuration:

```
Content-Security-Policy:
  default-src 'self';
  script-src 'self';
  style-src 'self' 'unsafe-inline';   /* Required by React Quill inline styles */
  img-src 'self' data:;               /* data: URIs for inline images in rich text */
  font-src 'self';
  connect-src 'self' ws://localhost:* wss://localhost:*;  /* WebSocket for dashboard (Unit 5) */
  frame-src 'none';
```

**Documented Exception**: `style-src 'unsafe-inline'` is required because React Quill injects inline styles for rich text formatting. This is a known limitation of the Quill editor. The risk is mitigated by:
1. DOMPurify sanitization of all rendered HTML content
2. `script-src` does NOT include `unsafe-inline` — script injection is still blocked

---

## DOMPurify Usage Pattern

```typescript
// Sanitize rich text HTML before rendering
import DOMPurify from 'dompurify';

function SafeHtml({ html }: { html: string }) {
  const sanitized = DOMPurify.sanitize(html, {
    ALLOWED_TAGS: ['p', 'br', 'strong', 'em', 'u', 'ol', 'ul', 'li', 'h1', 'h2', 'h3', 'a', 'blockquote', 'code', 'pre'],
    ALLOWED_ATTR: ['href', 'target', 'rel'],
  });
  return <div dangerouslySetInnerHTML={{ __html: sanitized }} />;
}
```

All rich text content (idea descriptions, comments with rich text) must use this pattern — never render unsanitized HTML with `dangerouslySetInnerHTML`.

---

## Environment Variables (Unit 4)

| Variable | Type | Default | Description |
|---|---|---|---|
| VITE_API_BASE_URL | string | http://localhost:4000/api | Backend API base URL (used in Unit 5) |
| VITE_WS_URL | string | ws://localhost:4000 | WebSocket URL (used in Unit 5) |

**Note**: These variables are defined but not used in Unit 4 (mock data only). They prepare the configuration for Unit 5 API integration.

---

## Project Scaffolding Command

```bash
npm create vite@latest frontend -- --template react-ts
cd frontend
npm install react-router-dom react-hook-form @hookform/resolvers zod chart.js react-chartjs-2 react-quill dompurify react-icons clsx date-fns
npm install -D tailwindcss postcss autoprefixer @types/dompurify
npx tailwindcss init -p
```
