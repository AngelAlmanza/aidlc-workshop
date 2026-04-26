export {
  Role,
  CampaignPhase,
  IdeaStatus,
  ScoreCategory,
  RecognitionBadge,
} from './enums';

// --- API Response Wrappers ---

export interface ApiResponse<T> {
  data: T;
  message: string;
  timestamp: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export interface ApiErrorResponse {
  statusCode: number;
  error: string;
  message: string | string[];
  timestamp: string;
  path: string;
}

// --- User Domain ---

export interface User {
  id: string;
  name: string;
  email: string;
  role: import('./enums').Role;
  active: boolean;
  requiresPasswordChange: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  role: import('./enums').Role;
}

// --- Campaign Domain ---

export interface Campaign {
  id: string;
  name: string;
  description: string;
  phase: import('./enums').CampaignPhase;
  activeStartDate: string;
  evaluationStartDate: string;
  closedDate: string;
  categories: Category[];
  createdAt: string;
  updatedAt: string;
}

// --- Category Domain ---

export interface Category {
  id: string;
  name: string;
  description?: string;
  active: boolean;
  campaignId?: string;
  createdAt: string;
}

// --- Idea Domain ---

export interface Idea {
  id: string;
  title: string;
  description: string;
  categoryId: string;
  category: Category;
  campaignId: string;
  expectedImpact: string;
  implementationApproach?: string;
  status: import('./enums').IdeaStatus;
  submitterId: string;
  submitter: { id: string; name: string };
  attachments: FileMetadata[];
  createdAt: string;
  updatedAt: string;
}

export interface IdeaDetail extends Idea {
  evaluationSummary?: EvaluationSummary;
  comments: Comment[];
}

// --- Evaluation Domain ---

export interface Evaluation {
  id: string;
  ideaId: string;
  evaluatorId: string;
  feasibility: import('./enums').ScoreCategory;
  impact: import('./enums').ScoreCategory;
  innovation: import('./enums').ScoreCategory;
  comment?: string;
  createdAt: string;
}

export interface EvaluationSummary {
  ideaId: string;
  averageFeasibility: number;
  averageImpact: number;
  averageInnovation: number;
  compositeScore: number;
  evaluationCount: number;
}

export interface EvaluatorBreakdown {
  evaluatorId: string;
  evaluatorName: string;
  feasibility: import('./enums').ScoreCategory;
  impact: import('./enums').ScoreCategory;
  innovation: import('./enums').ScoreCategory;
  comment?: string;
  createdAt: string;
}

// --- Comment Domain ---

export interface Comment {
  id: string;
  ideaId: string;
  authorId: string;
  author: { id: string; name: string; role: import('./enums').Role };
  content: string;
  createdAt: string;
}

// --- Dashboard Domain ---

export interface DashboardData {
  campaignId: string;
  campaignName: string;
  campaignPhase: import('./enums').CampaignPhase;
  ideas: DashboardIdeaEntry[];
  totalIdeas: number;
  totalEvaluations: number;
}

export interface DashboardIdeaEntry {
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

export interface LeaderboardEntry {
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

// --- Analytics Domain ---

export interface AnalyticsData {
  campaignId: string;
  campaignName: string;
  topIdeas: AnalyticsIdeaEntry[];
  dimensionComparison: DimensionComparisonEntry[];
  evaluatorBreakdown?: EvaluatorBreakdown[];
}

export interface AnalyticsIdeaEntry {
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

export interface DimensionComparisonEntry {
  ideaId: string;
  title: string;
  feasibility: number;
  impact: number;
  innovation: number;
}

// --- Recognition Domain ---

export interface RecognitionEntry {
  id: string;
  ideaId: string;
  ideaTitle: string;
  submitterName: string;
  submitterId: string;
  campaignId: string;
  campaignName: string;
  badge: import('./enums').RecognitionBadge;
  compositeScore: number;
  recognizedAt: string;
}

export interface CertificateData {
  recipientName: string;
  ideaTitle: string;
  campaignName: string;
  badge: import('./enums').RecognitionBadge;
  rank: number;
  compositeScore: number;
  recognizedAt: string;
}

// --- File Domain ---

export interface FileMetadata {
  id: string;
  filename: string;
  mimetype: string;
  size: number;
  ideaId: string;
  url: string;
  createdAt: string;
}

// --- Form DTOs ---

export interface LoginDto {
  email: string;
  password: string;
}

export interface ChangePasswordDto {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

export interface CreateUserDto {
  name: string;
  email: string;
  role: import('./enums').Role;
}

export interface ChangeRoleDto {
  role: import('./enums').Role;
}

export interface CreateCampaignDto {
  name: string;
  description: string;
  activeStartDate: string;
  evaluationStartDate: string;
  closedDate: string;
  categoryIds: string[];
}

export interface CreateIdeaDto {
  title: string;
  description: string;
  categoryId: string;
  campaignId: string;
  expectedImpact: string;
  implementationApproach?: string;
}

export interface DraftIdeaDto {
  title?: string;
  description?: string;
  categoryId?: string;
  campaignId: string;
  expectedImpact?: string;
  implementationApproach?: string;
}

export interface CreateEvaluationDto {
  ideaId: string;
  feasibility: import('./enums').ScoreCategory;
  impact: import('./enums').ScoreCategory;
  innovation: import('./enums').ScoreCategory;
  comment?: string;
}

export interface CreateCommentDto {
  ideaId: string;
  content: string;
}

export interface CreateCategoryDto {
  name: string;
  description?: string;
}

export interface UpdateCategoryDto {
  name?: string;
  description?: string;
}

// --- Navigation ---

export interface NavItem {
  label: string;
  path: string;
  icon: string;
  roles: import('./enums').Role[];
}

// --- Auth Context ---

export interface AuthContextValue {
  user: UserProfile | null;
  isAuthenticated: boolean;
  requiresPasswordChange: boolean;
  login: (dto: LoginDto) => Promise<void>;
  logout: () => Promise<void>;
  changePassword: (dto: ChangePasswordDto) => Promise<void>;
  switchRole: (role: import('./enums').Role) => void;
}
