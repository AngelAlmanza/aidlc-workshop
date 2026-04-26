# NFR Design Plan — Unit 4: Frontend — UI Design and Layout

## Unit Scope
- React + TypeScript + Vite frontend with Tailwind CSS
- DOMPurify for XSS prevention on rich text
- ErrorBoundary for fail-safe error handling
- Role-based route protection (client-side, defense-in-depth)
- Mock data layer (no API calls)

## Execution Plan

- [x] Step 1: Design AuthContext and route protection pattern (AuthRoute, RoleBasedRoute, password change enforcement)
- [x] Step 2: Design DOMPurify HTML sanitization pattern (SafeHtml component, allowed tags/attributes)
- [x] Step 3: Design ErrorBoundary and error handling pattern (global + page-level, fallback UI, toast errors)
- [x] Step 4: Design form validation pattern (React Hook Form + Zod schema composition, field error display)
- [x] Step 5: Design responsive layout pattern (sidebar toggle, breakpoint behavior, mobile overlay)
- [x] Step 6: Design mock data layer pattern (typed mock data, mock auth context with role switching)
- [x] Step 7: Design toast notification system pattern (ToastContext, auto-dismiss, stacking)
- [x] Step 8: Define logical components and module dependency graph
- [x] Step 9: Generate NFR design artifacts (nfr-design-patterns.md, logical-components.md)

---

## Clarifying Questions

Please answer the following questions to help clarify the NFR design for Unit 4.

## Question 1
For the mock auth context (used in Unit 4 to test role-based views), how should role switching work during development?

A) A dev-only toolbar/dropdown at the bottom of the screen that lets you switch between Employee, Panel Member, and Admin roles instantly
B) Multiple mock user accounts on the login page — select a user to "log in" as that role
C) Environment variable that sets the default role (requires restart to switch)
D) Other (please describe after [Answer]: tag below)

[Answer]: A

## Question 2
For the toast notification system, should toasts be managed via React Context (global state) or a lightweight event emitter pattern?

A) React Context + useReducer (ToastProvider wraps app, useToast() hook to trigger toasts from any component)
B) Event emitter pattern (standalone module, components subscribe/emit — no context nesting)
C) Other (please describe after [Answer]: tag below)

[Answer]: A

## Question 3
For the ErrorBoundary fallback UI, should the "Try Again" button reload the entire page or just reset the error boundary (re-render the failed component tree)?

A) Reset error boundary only (re-render children without full page reload — faster, preserves sidebar state)
B) Full page reload (window.location.reload() — simpler, guaranteed clean state)
C) Both options — "Try Again" resets boundary, "Reload Page" does full reload
D) Other (please describe after [Answer]: tag below)

[Answer]: B

