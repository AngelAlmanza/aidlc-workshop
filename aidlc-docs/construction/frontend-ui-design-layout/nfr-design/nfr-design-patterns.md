# NFR Design Patterns — Unit 4: Frontend — UI Design and Layout

## 1. AuthContext and Route Protection Pattern

### Pattern: React Context with Mock Auth + Route Guards
Authentication state is managed via React Context. Two guard components protect routes: `AuthRoute` (requires authentication) and `RoleBasedRoute` (requires specific roles). A forced password change state blocks all navigation.

### AuthContext Flow
```
App renders
  |
  v
AuthProvider wraps entire app
  → State: { user: UserProfile | null, isAuthenticated: boolean, requiresPasswordChange: boolean }
  → [Unit 4: mock] Initialized from mock users, switchable via DevToolbar
  → [Unit 5: replace] Initialized from session cookie / API call
  |
  v
AuthContext exposes:
  → user, isAuthenticated, requiresPasswordChange
  → login(dto) → [mock] set user from mock data by email
  → logout() → [mock] clear user, redirect to /login
  → changePassword(dto) → [mock] clear requiresPasswordChange flag
  → switchRole(role) → [mock only] switch to mock user with given role
```

### Route Guard: AuthRoute
```
<AuthRoute> renders
  |
  +-- Check isAuthenticated
  |     IF false → <Navigate to="/login" />
  |
  +-- Check requiresPasswordChange
  |     IF true AND current path !== /change-password
  |       → <Navigate to="/change-password" />
  |
  +-- ELSE → render children
```

### Route Guard: RoleBasedRoute
```
<RoleBasedRoute allowedRoles={[Role.ADMIN]}> renders
  |
  +-- Read user.role from AuthContext
  |
  +-- IF user.role in allowedRoles → render <Outlet />
  |
  +-- ELSE → <Navigate to={getDefaultRoute(user.role)} />
  |     Employee → /campaigns
  |     Panel Member → /evaluation
  |     Admin → /admin/users
```

### Password Change Enforcement
```
User logs in with requiresPasswordChange = true
  |
  v
AuthRoute detects requiresPasswordChange
  → Redirects ALL routes to /change-password
  → Sidebar is hidden (ChangePasswordPage uses centered card layout, no PageLayout)
  |
  v
User submits new password on /change-password
  → [mock] AuthContext.changePassword() clears flag
  → Redirect to role-appropriate default route
  → Sidebar becomes visible (PageLayout renders)
```

### Implementation
```typescript
interface AuthContextValue {
  user: UserProfile | null;
  isAuthenticated: boolean;
  requiresPasswordChange: boolean;
  login: (dto: LoginDto) => Promise<void>;
  logout: () => Promise<void>;
  changePassword: (dto: ChangePasswordDto) => Promise<void>;
  switchRole: (role: Role) => void; // Unit 4 dev-only
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [requiresPasswordChange, setRequiresPasswordChange] = useState(false);
  const navigate = useNavigate();

  const login = async (dto: LoginDto) => {
    // [Unit 4: mock] Find user in mock data by email
    const mockUser = mockUsers.find(u => u.email === dto.email);
    if (!mockUser) throw new Error('Invalid credentials');
    setUser({ id: mockUser.id, name: mockUser.name, email: mockUser.email, role: mockUser.role });
    setRequiresPasswordChange(mockUser.requiresPasswordChange);
  };

  const logout = async () => {
    setUser(null);
    setRequiresPasswordChange(false);
    navigate('/login');
  };

  const changePassword = async (_dto: ChangePasswordDto) => {
    setRequiresPasswordChange(false);
  };

  const switchRole = (role: Role) => {
    // Dev-only: switch to first mock user with given role
    const mockUser = mockUsers.find(u => u.role === role && u.active);
    if (mockUser) {
      setUser({ id: mockUser.id, name: mockUser.name, email: mockUser.email, role: mockUser.role });
      setRequiresPasswordChange(false);
    }
  };

  return (
    <AuthContext.Provider value={{
      user,
      isAuthenticated: user !== null,
      requiresPasswordChange,
      login, logout, changePassword, switchRole,
    }}>
      {children}
    </AuthContext.Provider>
  );
}
```

---

## 2. DOMPurify HTML Sanitization Pattern

### Pattern: SafeHtml Component with Strict Allowlist
All rich text HTML content is rendered through a `SafeHtml` component that sanitizes input via DOMPurify before using `dangerouslySetInnerHTML`. No component should ever use `dangerouslySetInnerHTML` directly.

### Allowed Tags and Attributes
```typescript
const DOMPURIFY_CONFIG: DOMPurify.Config = {
  ALLOWED_TAGS: [
    'p', 'br', 'strong', 'em', 'u', 's',
    'ol', 'ul', 'li',
    'h1', 'h2', 'h3',
    'a', 'blockquote', 'code', 'pre',
  ],
  ALLOWED_ATTR: ['href', 'target', 'rel'],
  ALLOW_DATA_ATTR: false,
};
```

### SafeHtml Component
```typescript
import DOMPurify from 'dompurify';

interface SafeHtmlProps {
  html: string;
  className?: string;
}

function SafeHtml({ html, className }: SafeHtmlProps) {
  const sanitized = DOMPurify.sanitize(html, DOMPURIFY_CONFIG);
  return (
    <div
      className={className}
      dangerouslySetInnerHTML={{ __html: sanitized }}
    />
  );
}
```

### Usage Points
| Component | Content Source | Notes |
|---|---|---|
| IdeaDetailPage | idea.description | Rich text from React Quill |
| IdeaCard | idea.description (truncated) | Truncated preview, still sanitized |
| CommentItem | comment.content | Plain text, but sanitized as defense-in-depth |

### Rule: No Direct dangerouslySetInnerHTML
Every instance of HTML rendering MUST go through `SafeHtml`. Code review should flag any direct use of `dangerouslySetInnerHTML` as a security violation.

---

## 3. ErrorBoundary and Error Handling Pattern

### Pattern: Global ErrorBoundary with Full Page Reload
A single global ErrorBoundary wraps the entire authenticated app. On unhandled React errors, it shows a fallback UI with a "Reload Page" button that performs `window.location.reload()` (Q3: B).

### ErrorBoundary Implementation
```typescript
interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
}

class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { hasError: false, error: null };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo): void {
    console.error('Unhandled React error:', error, errorInfo);
  }

  handleReload = (): void => {
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex flex-col items-center justify-center min-h-screen bg-gray-50">
          <div className="text-center p-8">
            <h1 className="text-2xl font-semibold text-gray-800 mb-4">
              Something went wrong
            </h1>
            <p className="text-gray-600 mb-6">
              An unexpected error occurred. Please reload the page.
            </p>
            <button
              onClick={this.handleReload}
              className="px-6 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700"
            >
              Reload Page
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
```

### Error Handling Hierarchy
```
<ErrorBoundary>                    ← Global: catches unhandled React errors
  <AuthProvider>
    <ToastProvider>
      <Routes>
        <PageLayout>               ← Layout errors caught by global boundary
          <PageContent />          ← Page errors caught by global boundary
        </PageLayout>
      </Routes>
    </ToastProvider>
  </AuthProvider>
</ErrorBoundary>
```

### Error Types and Handling
| Error Type | Handler | User Experience |
|---|---|---|
| Unhandled React render error | ErrorBoundary | "Something went wrong" + Reload button |
| Form validation error | React Hook Form + Zod | Inline field error messages |
| Mock data not found | Page-level check | "Not Found" page with back navigation |
| Action failure (submit, delete) | try/catch in handler | Error toast notification |
| Route not found | React Router catch-all | Redirect to /campaigns |

---

## 4. Form Validation Pattern

### Pattern: React Hook Form + Zod Schema Composition
Each form has a co-located Zod schema. React Hook Form manages form state with the `@hookform/resolvers/zod` resolver. Field errors are displayed inline below each input.

### Schema Definition Pattern
```typescript
// Example: LoginForm schema
import { z } from 'zod';

export const loginSchema = z.object({
  email: z.string().min(1, 'Email is required').email('Invalid email format'),
  password: z.string().min(1, 'Password is required'),
});

export type LoginFormData = z.infer<typeof loginSchema>;
```

### Form Component Pattern
```typescript
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

function LoginForm() {
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (data: LoginFormData) => {
    try {
      await auth.login(data);
    } catch {
      toast.error('Invalid credentials');
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <div>
        <label htmlFor="email">Email</label>
        <input id="email" type="email" {...register('email')} />
        {errors.email && <p className="text-red-600 text-sm">{errors.email.message}</p>}
      </div>
      <div>
        <label htmlFor="password">Password</label>
        <input id="password" type="password" {...register('password')} />
        {errors.password && <p className="text-red-600 text-sm">{errors.password.message}</p>}
      </div>
      <button type="submit" disabled={isSubmitting}>
        {isSubmitting ? 'Logging in...' : 'Log In'}
      </button>
    </form>
  );
}
```

### Field Error Display Pattern
```
<label> ← Always present, associated via htmlFor
<input> ← Styled with red border on error: border-red-500
<p className="text-red-600 text-sm"> ← Error message from Zod, shown only when error exists
```

### Zod Schemas Per Form
| Form | Schema File | Key Validations |
|---|---|---|
| LoginForm | loginSchema | email: required + email format; password: required |
| ChangePasswordForm | changePasswordSchema | currentPassword: required; newPassword: min 8; confirmPassword: must match |
| IdeaForm (submit) | ideaSubmitSchema | title: required, max 200; description: required; categoryId: required; expectedImpact: required |
| IdeaForm (draft) | ideaDraftSchema | campaignId: required; all others optional |
| CampaignForm | campaignSchema | name: required, max 200; description: required; 3 dates: required, chronological order |
| ScoringForm | evaluationSchema | feasibility, impact, innovation: required enum; comment: optional, max 1000 |
| UserForm | createUserSchema | name: required, min 2, max 100; email: required + email format; role: required enum |
| CategoryForm | categorySchema | name: required, max 100; description: optional, max 500 |
| CommentForm | commentSchema | content: required, max 2000 |

---

## 5. Responsive Layout Pattern

### Pattern: Sidebar with Mobile Hamburger Overlay
Desktop shows a fixed left sidebar. Tablet and mobile hide the sidebar behind a hamburger menu that slides in as an overlay.

### Layout State Management
```typescript
function PageLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Desktop sidebar — always visible ≥1024px */}
      <div className="hidden lg:fixed lg:inset-y-0 lg:flex lg:w-64">
        <Sidebar />
      </div>

      {/* Mobile sidebar overlay — visible when sidebarOpen */}
      <SidebarOverlay
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      {/* Main content */}
      <div className="lg:ml-64">
        {/* Mobile hamburger header */}
        <div className="lg:hidden flex items-center p-4 border-b">
          <button onClick={() => setSidebarOpen(true)} aria-label="Open menu">
            <HiMenu className="h-6 w-6" />
          </button>
        </div>

        {/* Page content */}
        <main className="p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
```

### SidebarOverlay Implementation
```typescript
function SidebarOverlay({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  return (
    <>
      {/* Backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
          onClick={onClose}
        />
      )}

      {/* Sliding sidebar */}
      <div className={clsx(
        'fixed inset-y-0 left-0 w-64 bg-white z-50 transform transition-transform duration-300 lg:hidden',
        isOpen ? 'translate-x-0' : '-translate-x-full'
      )}>
        <Sidebar onNavClick={onClose} />
      </div>
    </>
  );
}
```

### Breakpoint Behavior Summary
| Breakpoint | Sidebar | Hamburger | Content Margin |
|---|---|---|---|
| ≥1024px (lg) | Fixed, visible | Hidden | ml-64 (256px) |
| <1024px | Hidden | Visible | None (full width) |

---

## 6. Mock Data Layer Pattern

### Pattern: Typed Static Imports with Dev Role Switcher
Mock data is defined as typed TypeScript arrays in `src/mocks/`. A dev-only toolbar at the bottom of the screen allows instant role switching (Q1: A).

### Mock Data Structure
```
src/mocks/
  users.ts          → export const mockUsers: User[]
  campaigns.ts      → export const mockCampaigns: Campaign[]
  categories.ts     → export const mockCategories: Category[]
  ideas.ts          → export const mockIdeas: Idea[]
  evaluations.ts    → export const mockEvaluations: Evaluation[]
  comments.ts       → export const mockComments: Comment[]
  dashboard.ts      → export const mockDashboardData: Record<string, DashboardData>
  analytics.ts      → export const mockAnalyticsData: Record<string, AnalyticsData>
  recognition.ts    → export const mockRecognitionEntries: RecognitionEntry[]
  certificates.ts   → export const mockCertificateData: Record<string, CertificateData>
  index.ts          → re-exports all mock data
```

### Mock Data Conventions
- All mock data uses the domain entity interfaces from `types/`
- IDs use readable prefixes: `user-1`, `campaign-1`, `idea-1`, etc.
- Dates use realistic ISO 8601 strings
- Mock users: 10 total (3 admins, 3 panel members, 4 employees)
- One admin has `requiresPasswordChange: true` for testing forced password change
- Mock campaigns: 4 total (one per phase: DRAFT, ACTIVE, EVALUATION, CLOSED)

### DevToolbar Component
```typescript
function DevToolbar() {
  const { user, switchRole } = useAuth();

  // Only render in development
  if (import.meta.env.PROD) return null;

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-gray-900 text-white p-2 flex items-center gap-4 z-50 text-sm">
      <span className="font-mono">DEV</span>
      <span>Current: {user?.name} ({user?.role})</span>
      <div className="flex gap-2">
        <button
          onClick={() => switchRole(Role.EMPLOYEE)}
          className={clsx('px-2 py-1 rounded', user?.role === Role.EMPLOYEE && 'bg-blue-600')}
        >
          Employee
        </button>
        <button
          onClick={() => switchRole(Role.PANEL_MEMBER)}
          className={clsx('px-2 py-1 rounded', user?.role === Role.PANEL_MEMBER && 'bg-green-600')}
        >
          Panel Member
        </button>
        <button
          onClick={() => switchRole(Role.ADMIN)}
          className={clsx('px-2 py-1 rounded', user?.role === Role.ADMIN && 'bg-red-600')}
        >
          Admin
        </button>
      </div>
    </div>
  );
}
```

### DevToolbar Placement
```
<ErrorBoundary>
  <AuthProvider>
    <ToastProvider>
      <Routes>...</Routes>
      <ToastContainer />
      <DevToolbar />          ← Dev-only, bottom of screen
    </ToastProvider>
  </AuthProvider>
</ErrorBoundary>
```

---

## 7. Toast Notification System Pattern

### Pattern: React Context + useReducer with Auto-Dismiss
Toast state is managed via `ToastProvider` (React Context + useReducer). Any component can trigger toasts via the `useToast()` hook (Q2: A). Toasts stack in the top-right corner.

### Toast State
```typescript
interface Toast {
  id: string;
  type: 'success' | 'error' | 'warning';
  message: string;
}

type ToastAction =
  | { type: 'ADD'; payload: Toast }
  | { type: 'REMOVE'; payload: string };

function toastReducer(state: Toast[], action: ToastAction): Toast[] {
  switch (action.type) {
    case 'ADD':
      return [...state, action.payload];
    case 'REMOVE':
      return state.filter(t => t.id !== action.payload);
  }
}
```

### ToastProvider
```typescript
interface ToastContextValue {
  success: (message: string) => void;
  error: (message: string) => void;
  warning: (message: string) => void;
}

function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, dispatch] = useReducer(toastReducer, []);

  const addToast = (type: Toast['type'], message: string) => {
    const id = crypto.randomUUID();
    dispatch({ type: 'ADD', payload: { id, type, message } });

    // Auto-dismiss (success: 5s, warning: 8s, error: manual only)
    if (type === 'success') setTimeout(() => dismiss(id), 5000);
    if (type === 'warning') setTimeout(() => dismiss(id), 8000);
  };

  const dismiss = (id: string) => dispatch({ type: 'REMOVE', payload: id });

  return (
    <ToastContext.Provider value={{
      success: (msg) => addToast('success', msg),
      error: (msg) => addToast('error', msg),
      warning: (msg) => addToast('warning', msg),
    }}>
      {children}
      <ToastContainer toasts={toasts} onDismiss={dismiss} />
    </ToastContext.Provider>
  );
}
```

### ToastContainer Rendering
```typescript
function ToastContainer({ toasts, onDismiss }: { toasts: Toast[]; onDismiss: (id: string) => void }) {
  return (
    <div className="fixed top-4 right-4 z-50 flex flex-col gap-2">
      {toasts.map(toast => (
        <div
          key={toast.id}
          role="alert"
          className={clsx(
            'px-4 py-3 rounded-lg shadow-lg flex items-center gap-3 min-w-[300px]',
            toast.type === 'success' && 'bg-green-500 text-white',
            toast.type === 'error' && 'bg-red-500 text-white',
            toast.type === 'warning' && 'bg-yellow-500 text-black',
          )}
        >
          <span className="flex-1">{toast.message}</span>
          <button onClick={() => onDismiss(toast.id)} aria-label="Dismiss">
            <HiX className="h-4 w-4" />
          </button>
        </div>
      ))}
    </div>
  );
}
```

### Usage
```typescript
function SomeComponent() {
  const toast = useToast();

  const handleAction = () => {
    try {
      // ... action
      toast.success('Action completed');
    } catch {
      toast.error('Action failed');
    }
  };
}
```

---

## 8. Confirmation Dialog Pattern

### Pattern: Controlled Modal with Promise-Based API
ConfirmDialog is a reusable modal triggered by destructive actions. It uses a controlled `isOpen` prop pattern.

### Implementation
```typescript
function ConfirmDialog({
  isOpen, title, message, confirmLabel = 'Confirm', cancelLabel = 'Cancel',
  variant = 'default', onConfirm, onCancel,
}: ConfirmDialogProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Backdrop */}
      <div className="fixed inset-0 bg-black bg-opacity-50" onClick={onCancel} />

      {/* Dialog */}
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="confirm-title"
        className="relative bg-white rounded-lg shadow-xl p-6 max-w-md w-full mx-4"
      >
        <h2 id="confirm-title" className="text-lg font-semibold mb-2">{title}</h2>
        <p className="text-gray-600 mb-6">{message}</p>
        <div className="flex justify-end gap-3">
          <button onClick={onCancel} className="px-4 py-2 border rounded-lg hover:bg-gray-50">
            {cancelLabel}
          </button>
          <button
            onClick={onConfirm}
            className={clsx(
              'px-4 py-2 rounded-lg text-white',
              variant === 'danger' ? 'bg-red-600 hover:bg-red-700' : 'bg-primary-600 hover:bg-primary-700'
            )}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
```

### Keyboard Support
- Escape key calls `onCancel`
- Focus trapped within dialog (Tab cycles through Cancel and Confirm buttons)

---

## 9. Security Event Logging — Frontend Events

### Console Log Events (Development Only)
| Event | Level | Trigger |
|---|---|---|
| AUTH_LOGIN | info | User logs in (mock) |
| AUTH_LOGOUT | info | User logs out |
| AUTH_PASSWORD_CHANGED | info | Password change completed |
| AUTH_ROLE_SWITCHED | info | Dev toolbar role switch |
| ROUTE_ACCESS_DENIED | warn | User attempted unauthorized route |
| ERROR_BOUNDARY_CAUGHT | error | Unhandled React error caught |
| XSS_SANITIZED | warn | DOMPurify removed content from HTML |

### Log Format
```typescript
console.error('[ERROR_BOUNDARY_CAUGHT]', { error: error.message, componentStack });
console.warn('[ROUTE_ACCESS_DENIED]', { path, userRole, requiredRoles });
```
