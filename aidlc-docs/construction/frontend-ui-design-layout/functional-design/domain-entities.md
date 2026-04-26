# Domain Entities — Unit 4: Frontend — UI Design and Layout

## Overview
Frontend TypeScript interfaces and types mirroring backend API contracts. These types are used throughout the React application for type safety with mock data in Unit 4 and real API responses in Unit 5.

---

## 1. Core Enums

### Role
```typescript
enum Role {
  EMPLOYEE = 'EMPLOYEE',
  PANEL_MEMBER = 'PANEL_MEMBER',
  ADMIN = 'ADMIN',
}
```

### CampaignPhase
```typescript
enum CampaignPhase {
  DRAFT = 'DRAFT',
  ACTIVE = 'ACTIVE',
  EVALUATION = 'EVALUATION',
  CLOSED = 'CLOSED',
}
```

### IdeaStatus
```typescript
enum IdeaStatus {
  DRAFT = 'DRAFT',
  SUBMITTED = 'SUBMITTED',
}
```

### ScoreCategory
```typescript
enum ScoreCategory {
  LOW = 'LOW',
  MEDIUM = 'MEDIUM',
  HIGH = 'HIGH',
}
```
Mapping: LOW=1, MEDIUM=2, HIGH=3

### RecognitionBadge
```typescript
enum RecognitionBadge {
  GOLD = 'GOLD',
  SILVER = 'SILVER',
  BRONZE = 'BRONZE',
}
```

---

## 2. API Response Wrappers

### ApiResponse\<T\>
```typescript
interface ApiResponse<T> {
  data: T;
  message: string;
  timestamp: string; // ISO 8601
}
```

### PaginatedResponse\<T\>
```typescript
interface PaginatedResponse<T> {
  data: T[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}
```

### ApiErrorResponse
```typescript
interface ApiErrorResponse {
  statusCode: number;
  error: string;
  message: string | string[];
  timestamp: string;
  path: string;
}
```

---

## 3. User Domain

### User
```typescript
interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  active: boolean;
  requiresPasswordChange: boolean;
  createdAt: string;
  updatedAt: string;
}
```

### UserProfile
```typescript
interface UserProfile {
  id: string;
  name: string;
  email: string;
  role: Role;
}
```

### SessionResponse
```typescript
interface SessionResponse {
  user: UserProfile;
  requiresPasswordChange: boolean;
}
```

---

## 4. Campaign Domain

### Campaign
```typescript
interface Campaign {
  id: string;
  name: string;
  description: string;
  phase: CampaignPhase;
  activeStartDate: string;
  evaluationStartDate: string;
  closedDate: string;
  categories: Category[];
  createdAt: string;
  updatedAt: string;
}
```

---

## 5. Category Domain

### Category
```typescript
interface Category {
  id: string;
  name: string;
  description?: string;
  active: boolean;
  campaignId?: string; // null = global category
  createdAt: string;
}
```

---

## 6. Idea Domain

### Idea
```typescript
interface Idea {
  id: string;
  title: string;
  description: string; // rich text HTML
  categoryId: string;
  category: Category;
  campaignId: string;
  expectedImpact: string;
  implementationApproach?: string;
  status: IdeaStatus;
  submitterId: string;
  submitter: { id: string; name: string };
  attachments: FileMetadata[];
  createdAt: string;
  updatedAt: string;
}
```

### IdeaDetail
Extends Idea with evaluation summary and comments:
```typescript
interface IdeaDetail extends Idea {
  evaluationSummary?: EvaluationSummary;
  comments: Comment[];
}
```

---

## 7. Evaluation Domain

### Evaluation
```typescript
interface Evaluation {
  id: string;
  ideaId: string;
  evaluatorId: string;
  feasibility: ScoreCategory;
  impact: ScoreCategory;
  innovation: ScoreCategory;
  comment?: string;
  createdAt: string;
}
```

### EvaluationSummary
```typescript
interface EvaluationSummary {
  ideaId: string;
  averageFeasibility: number;
  averageImpact: number;
  averageInnovation: number;
  compositeScore: number;
  evaluationCount: number;
}
```

### EvaluatorBreakdown
```typescript
interface EvaluatorBreakdown {
  evaluatorId: string;
  evaluatorName: string;
  feasibility: ScoreCategory;
  impact: ScoreCategory;
  innovation: ScoreCategory;
  comment?: string;
  createdAt: string;
}
```

---

## 8. Comment Domain

### Comment
```typescript
interface Comment {
  id: string;
  ideaId: string;
  authorId: string;
  author: { id: string; name: string; role: Role };
  content: string;
  createdAt: string;
}
```

---

## 9. Dashboard Domain

### DashboardData
```typescript
interface DashboardData {
  campaignId: string;
  campaignName: string;
  campaignPhase: CampaignPhase;
  ideas: DashboardIdeaEntry[];
  totalIdeas: number;
  totalEvaluations: number;
}
```

### DashboardIdeaEntry
```typescript
interface DashboardIdeaEntry {
  ideaId: string;
  title: string;
  category: string;
  submitterName: string;
  averageFeasibility: number;
  averageImpact: number;
  averageInnovation: number;
  compositeScore: number;
  evaluationCount: number;
}
```

### LeaderboardEntry
```typescript
interface LeaderboardEntry {
  rank: number;
  ideaId: string;
  title: string;
  category: string;
  submitterName: string;
  compositeScore: number;
  feasibilityAvg: number;
  impactAvg: number;
  innovationAvg: number;
  evaluationCount: number;
}
```

---

## 10. Analytics Domain

### AnalyticsData
```typescript
interface AnalyticsData {
  campaignId: string;
  campaignName: string;
  topIdeas: AnalyticsIdeaEntry[];
  dimensionComparison: DimensionComparisonEntry[];
  evaluatorBreakdown?: EvaluatorBreakdown[]; // admin only
}
```

### AnalyticsIdeaEntry
```typescript
interface AnalyticsIdeaEntry {
  ideaId: string;
  title: string;
  category: string;
  submitterName: string;
  compositeScore: number;
  feasibilityAvg: number;
  impactAvg: number;
  innovationAvg: number;
  evaluationCount: number;
}
```

### DimensionComparisonEntry
```typescript
interface DimensionComparisonEntry {
  ideaId: string;
  title: string;
  feasibility: number;
  impact: number;
  innovation: number;
}
```

---

## 11. Recognition Domain

### RecognitionEntry
```typescript
interface RecognitionEntry {
  id: string;
  ideaId: string;
  ideaTitle: string;
  submitterName: string;
  campaignId: string;
  campaignName: string;
  badge: RecognitionBadge;
  compositeScore: number;
  recognizedAt: string;
}
```

### CertificateData
```typescript
interface CertificateData {
  recipientName: string;
  ideaTitle: string;
  campaignName: string;
  badge: RecognitionBadge;
  rank: number; // 1, 2, or 3
  compositeScore: number;
  recognizedAt: string;
}
```

---

## 12. File Domain

### FileMetadata
```typescript
interface FileMetadata {
  id: string;
  filename: string;
  mimetype: string;
  size: number;
  ideaId: string;
  url: string; // presigned URL or placeholder
  createdAt: string;
}
```

---

## 13. Form DTOs (Frontend Input Types)

### LoginDto
```typescript
interface LoginDto {
  email: string;
  password: string;
}
```

### ChangePasswordDto
```typescript
interface ChangePasswordDto {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}
```

### CreateUserDto
```typescript
interface CreateUserDto {
  name: string;
  email: string;
  role: Role;
}
```

### ChangeRoleDto
```typescript
interface ChangeRoleDto {
  role: Role;
}
```

### CreateCampaignDto
```typescript
interface CreateCampaignDto {
  name: string;
  description: string;
  activeStartDate: string;
  evaluationStartDate: string;
  closedDate: string;
  categoryIds: string[];
}
```

### CreateIdeaDto
```typescript
interface CreateIdeaDto {
  title: string;
  description: string;
  categoryId: string;
  campaignId: string;
  expectedImpact: string;
  implementationApproach?: string;
}
```

### DraftIdeaDto
```typescript
interface DraftIdeaDto {
  title?: string;
  description?: string;
  categoryId?: string;
  campaignId: string;
  expectedImpact?: string;
  implementationApproach?: string;
}
```

### CreateEvaluationDto
```typescript
interface CreateEvaluationDto {
  ideaId: string;
  feasibility: ScoreCategory;
  impact: ScoreCategory;
  innovation: ScoreCategory;
  comment?: string;
}
```

### CreateCommentDto
```typescript
interface CreateCommentDto {
  ideaId: string;
  content: string;
}
```

### CreateCategoryDto
```typescript
interface CreateCategoryDto {
  name: string;
  description?: string;
}
```

### UpdateCategoryDto
```typescript
interface UpdateCategoryDto {
  name?: string;
  description?: string;
}
```

---

## 14. Navigation & Auth Context

### AuthContextValue
```typescript
interface AuthContextValue {
  user: UserProfile | null;
  isAuthenticated: boolean;
  requiresPasswordChange: boolean;
  login: (dto: LoginDto) => Promise<void>;
  logout: () => Promise<void>;
  changePassword: (dto: ChangePasswordDto) => Promise<void>;
}
```

### NavItem
```typescript
interface NavItem {
  label: string;
  path: string;
  icon: string; // icon identifier
  roles: Role[]; // which roles can see this item
  children?: NavItem[];
}
```
