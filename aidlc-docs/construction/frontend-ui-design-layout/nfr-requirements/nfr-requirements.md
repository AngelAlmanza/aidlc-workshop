# NFR Requirements — Unit 4: Frontend — UI Design and Layout

## 1. Security Requirements

### SECURITY-01: Encryption at Rest and in Transit
**Status**: N/A
- Unit 4 is a client-side React application with mock data only — no data persistence stores
- No database connections, no object storage, no file system writes
- Production: frontend served over HTTPS (enforced by backend HSTS header from Unit 0)

### SECURITY-02: Access Logging on Network Intermediaries
**Status**: N/A
- No load balancers, API gateways, or CDN distributions configured in Unit 4
- Frontend is a static SPA served by Vite dev server in development
- Production access logging deferred to Infrastructure Design

### SECURITY-03: Application-Level Logging
**Status**: Partially Applicable
- ErrorBoundary catches unhandled React errors and logs to `console.error`
- No structured logging framework in Unit 4 (deferred — Q5: B)
- No PII logged to console (mock data uses placeholder names/emails)
- Production: future integration with monitoring service in Unit 5 or later

### SECURITY-04: HTTP Security Headers for Web Applications
**Status**: Compliant (delegated to backend)
- CSP, HSTS, X-Content-Type-Options, X-Frame-Options, Referrer-Policy all set by backend Helmet middleware (Q2: A — backend-only CSP)
- Frontend does not set CSP meta tags — single source of truth in backend
- Vite dev server: no security headers in development (acceptable for local dev)
- React Quill requires `unsafe-inline` in CSP for styles — documented exception for backend CSP configuration:
  - `style-src 'self' 'unsafe-inline'` — required by React Quill's inline style injection
  - `script-src 'self'` — no unsafe-eval or unsafe-inline for scripts

### SECURITY-05: Input Validation on All API Parameters
**Status**: Compliant
- All forms validated client-side using React Hook Form + Zod schemas before submission
- Validation schemas defined per form (see business-rules.md BR-FE-07, BR-FE-12, BR-FE-22)
- File attachment validation: type allowlist, size limit, count limit (BR-FE-10)
- Client-side validation is defense-in-depth — backend validation remains authoritative (Unit 1-3)
- No API calls in Unit 4 (mock data) — validation prepares for Unit 5 integration

### SECURITY-08: Application-Level Access Control
**Status**: Compliant
- Route protection via AuthRoute and RoleBasedRoute components (BR-FE-02)
- Unauthenticated users redirected to /login
- Unauthorized role access redirected to role-appropriate default route
- Password change enforcement blocks all navigation until completed (BR-FE-03)
- Client-side access control is UI-level only — backend enforces authoritative access control
- Sidebar navigation filtered by role (BR-FE-01) — no hidden admin routes exposed in client bundle
  - Note: route definitions exist in bundle but are protected by RoleBasedRoute guards
  - Server-side authorization is the authoritative control (defense in depth)

### SECURITY-09: Security Hardening and Misconfiguration Prevention
**Status**: Compliant
- No default credentials in frontend code
- Error messages shown to users are generic (ErrorBoundary shows "Something went wrong")
- No stack traces, internal paths, or framework versions exposed to users
- Vite production build strips console.log statements (configurable)
- No source maps in production build (default Vite behavior for `vite build`)
- React strict mode enabled in development for detecting potential issues

### SECURITY-10: Software Supply Chain Security
**Status**: Compliant
- All dependencies pinned with exact versions in package.json
- package-lock.json committed to version control
- No unused dependencies — each package has a documented purpose (see tech-stack-decisions.md)
- All dependencies sourced from npm official registry
- Vite build uses pinned dependency versions from lock file
- DOMPurify added for HTML sanitization (trusted, widely-used library)

### SECURITY-11: Secure Design Principles
**Status**: Compliant
- Authentication logic isolated in AuthContext (separation of concerns)
- Route protection isolated in AuthRoute/RoleBasedRoute components
- Form validation isolated in Zod schemas (reusable, testable)
- Rich text HTML sanitized via DOMPurify before rendering (defense in depth)
- No business logic duplication — frontend enforces UI rules, backend enforces business rules

### SECURITY-12: Authentication and Credential Management
**Status**: Partially Applicable
- Unit 4 uses mock AuthContext (no real authentication)
- Mock auth simulates session behavior for UI testing
- No credentials stored in frontend code or localStorage
- No tokens in URL parameters
- Production (Unit 5): session cookies managed by backend (HttpOnly, Secure, SameSite)
- No hardcoded credentials in source code

### SECURITY-13: Software and Data Integrity Verification
**Status**: Compliant
- Rich text HTML from React Quill sanitized via DOMPurify before rendering (prevents stored XSS)
- No deserialization of untrusted data — mock data is typed TypeScript
- No external CDN scripts — all dependencies bundled by Vite
- If external CDN resources are added in future, SRI hashes must be included

### SECURITY-14: Alerting and Monitoring
**Status**: N/A for Unit 4
- No monitoring or alerting infrastructure in frontend Unit 4
- ErrorBoundary logs to console only
- Production monitoring deferred to Infrastructure Design / Unit 5

### SECURITY-15: Exception Handling and Fail-Safe Defaults
**Status**: Compliant
- Global ErrorBoundary at application root catches unhandled React errors
- ErrorBoundary renders fallback UI with "Try Again" button (fail safe — no blank screen)
- Individual page-level error states for data loading failures
- Form submission errors show toast notifications (no silent failures)
- Modal/dialog errors don't crash the parent page (isolated error handling)
- No unhandled promise rejections — all async operations in mock layer use try/catch

### Non-Applicable Security Rules for Unit 4
| Rule | Status | Rationale |
|---|---|---|
| SECURITY-01 | N/A | No data persistence stores in frontend |
| SECURITY-02 | N/A | No network intermediaries in frontend |
| SECURITY-06 | N/A | No IAM policies in frontend |
| SECURITY-07 | N/A | No network configuration in frontend |
| SECURITY-14 | N/A | No monitoring infrastructure in Unit 4 |

---

## 2. Performance Requirements

### Performance Approach
No specific Lighthouse score targets for Unit 4 (Q1: C). Focus on functional correctness. Performance optimization deferred to Unit 5.

### Baseline Expectations (Non-Blocking)
| Metric | Expectation | Notes |
|---|---|---|
| Initial page load | < 3 seconds (dev server) | Vite HMR provides fast dev experience |
| Route navigation | < 500ms | Client-side routing, no server round-trips |
| Form interaction | Instant | React Hook Form minimizes re-renders |
| Mock data rendering | < 100ms | Static imports, no async loading |
| Chart rendering | < 1 second | Chart.js renders on canvas, efficient for mock data volumes |

### Bundle Optimization
- Deferred to Unit 5 (Q4: C)
- Unit 4 ships as a single bundle (no code splitting)
- Vite's default tree shaking applies automatically
- No lazy loading of routes or heavy components in Unit 4
- Unit 5 will add: route-based code splitting via React.lazy(), lazy loading of Chart.js and React Quill

---

## 3. Accessibility Requirements

### Accessibility Approach
Minimal accessibility — rely on semantic HTML defaults, add ARIA only where needed (Q3: C).

### Implemented in Unit 4
| Area | Approach |
|---|---|
| Semantic HTML | Use `<nav>`, `<main>`, `<header>`, `<footer>`, `<section>`, `<article>`, `<button>`, `<table>` appropriately |
| Form labels | All form inputs have associated `<label>` elements |
| Focus visibility | Tailwind's `focus:ring` utilities on interactive elements |
| Modals | `role="dialog"`, `aria-modal="true"`, `aria-labelledby` on ConfirmDialog and form modals |
| Alerts/Toasts | `role="alert"` on toast notifications |
| Loading states | `aria-busy="true"` on loading containers |
| Images | `alt` attributes on all `<img>` elements |
| Color contrast | Professional blue theme provides sufficient contrast for text on white backgrounds |

### Deferred to Future
- Skip navigation links
- Full keyboard trap management in modals (basic Escape-to-close implemented)
- Screen reader announcements for dynamic content updates
- Comprehensive ARIA landmarks beyond semantic HTML
- Reduced motion preferences (`prefers-reduced-motion`)

---

## 4. Reliability Requirements

### Error Handling Strategy
Simple ErrorBoundary + console.error (Q5: B).

### Error Handling Patterns
| Scenario | Behavior |
|---|---|
| Unhandled React error | ErrorBoundary catches, shows fallback UI, logs to console.error |
| Form validation failure | Inline field errors via React Hook Form, no page crash |
| Mock data not found | Show "Not Found" page with navigation back |
| Modal error | Close modal, show error toast, parent page unaffected |
| Route not found | Redirect to /campaigns (default route) |
| Auth context missing | Redirect to /login |

### Graceful Degradation
- If Chart.js fails to render, show "Chart unavailable" placeholder text
- If React Quill fails to load, fall back to plain `<textarea>`
- If mock data is malformed, ErrorBoundary catches and shows fallback

---

## 5. Maintainability Requirements

### Code Organization
- Feature-based folder structure (one folder per feature with pages/ and components/)
- Shared components in `shared/components/`
- Types centralized in `types/`
- Mock data centralized in `mocks/`
- Each component in its own file (one component per file)

### TypeScript Strictness
- `strict: true` in tsconfig.json
- No `any` types — all props and state fully typed
- Shared interfaces imported from `types/` (single source of truth)

### Testing (Unit 4 Scope)
- No automated tests in Unit 4 (testing deferred to Unit 5 build-and-test)
- Manual testing via mock data and role switching
- Zod schemas are independently testable (pure functions)

---

## 6. Security Compliance Summary

| SECURITY Rule | Status | Notes |
|---|---|---|
| SECURITY-01 | N/A | No data stores in frontend |
| SECURITY-02 | N/A | No network intermediaries |
| SECURITY-03 | Partial | ErrorBoundary + console.error; structured logging deferred |
| SECURITY-04 | Compliant | Delegated to backend Helmet; React Quill CSP exception documented |
| SECURITY-05 | Compliant | Zod schemas on all forms |
| SECURITY-06 | N/A | No IAM policies |
| SECURITY-07 | N/A | No network configuration |
| SECURITY-08 | Compliant | AuthRoute + RoleBasedRoute; server-side is authoritative |
| SECURITY-09 | Compliant | No defaults, generic errors, no source maps in prod |
| SECURITY-10 | Compliant | Pinned deps, lock file, no unused packages |
| SECURITY-11 | Compliant | Separated auth/routing/validation concerns; DOMPurify for XSS |
| SECURITY-12 | Partial | Mock auth in Unit 4; real session management in Unit 5 |
| SECURITY-13 | Compliant | DOMPurify sanitization; no CDN scripts |
| SECURITY-14 | N/A | No monitoring in Unit 4 |
| SECURITY-15 | Compliant | ErrorBoundary, fail-safe defaults, no silent failures |

No blocking security findings.
