# NFR Requirements Plan — Unit 4: Frontend — UI Design and Layout

## Unit Scope
- React + TypeScript + Vite frontend application
- Tailwind CSS styling with professional blue theme
- React Hook Form + Zod validation
- Chart.js for analytics visualizations
- React Quill for rich text editing
- All pages rendered with mock/static data (no API calls)

## Execution Plan

- [x] Step 1: Assess frontend security requirements (CSP, XSS prevention, dependency security, SRI)
- [x] Step 2: Define client-side performance targets (bundle size, page load, rendering, Lighthouse scores)
- [x] Step 3: Define accessibility requirements (ARIA, keyboard navigation, screen reader support)
- [x] Step 4: Define reliability requirements (error boundaries, graceful degradation, offline behavior)
- [x] Step 5: Assess tech stack additions and version pinning for all frontend dependencies
- [x] Step 6: Map SECURITY rules compliance for Unit 4 (frontend-applicable rules)
- [x] Step 7: Generate NFR requirements artifacts (nfr-requirements.md, tech-stack-decisions.md)

---

## Clarifying Questions

Please answer the following questions to help clarify the NFR requirements for Unit 4.

## Question 1
What Lighthouse performance score target should the frontend aim for?

A) 90+ on all categories (Performance, Accessibility, Best Practices, SEO) — high bar, requires optimization effort
B) 80+ on all categories — good balance of quality and development speed
C) No specific Lighthouse target — focus on functional correctness first, optimize later
D) Other (please describe after [Answer]: tag below)

[Answer]: C

## Question 2
Should the frontend implement Content Security Policy (CSP) meta tags in the HTML, or rely entirely on the backend (Helmet) to set CSP headers?

A) Backend-only CSP via Helmet headers (simpler, single source of truth)
B) Both — CSP meta tag in index.html as fallback + backend Helmet headers as primary
C) Frontend-only CSP meta tag (for static hosting scenarios where backend doesn't serve HTML)
D) Other (please describe after [Answer]: tag below)

[Answer]: A

## Question 3
What level of keyboard navigation and screen reader support should be implemented in Unit 4?

A) Full WCAG 2.1 AA compliance — all interactive elements keyboard-accessible, ARIA labels on all components, skip navigation links, focus management
B) Basic keyboard support — tab navigation works, focus visible on all interactive elements, ARIA labels on forms and buttons
C) Minimal — rely on semantic HTML defaults, add ARIA only where needed (forms, modals, alerts)
D) Other (please describe after [Answer]: tag below)

[Answer]: C

## Question 4
Should the frontend bundle be analyzed and optimized for size in Unit 4, or defer optimization to Unit 5?

A) Optimize in Unit 4 — code splitting per route, lazy loading of heavy components (Chart.js, React Quill), tree shaking
B) Basic setup in Unit 4 (route-based code splitting only), full optimization in Unit 5
C) Defer all optimization to Unit 5 — focus on correctness in Unit 4
D) Other (please describe after [Answer]: tag below)

[Answer]: C

## Question 5
For error handling in the frontend, should we implement a global error reporting mechanism (e.g., console-based error logger with structured format), or just use ErrorBoundary with console.error?

A) Structured error logger service (logs to console in dev, prepared for future integration with monitoring service)
B) Simple ErrorBoundary + console.error (minimal, sufficient for Unit 4)
C) Other (please describe after [Answer]: tag below)

[Answer]: B

## Question 6
Should the React Quill rich text editor output be sanitized on the client side before display (to prevent stored XSS from mock data or future API responses)?

A) Yes — use DOMPurify to sanitize HTML before rendering with dangerouslySetInnerHTML
B) No — trust backend sanitization only (frontend renders HTML as-is)
C) Both — sanitize on frontend as defense-in-depth, backend also sanitizes
D) Other (please describe after [Answer]: tag below)

[Answer]: A

