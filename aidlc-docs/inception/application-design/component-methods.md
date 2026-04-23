# Component Methods — Ideation Portal

Method signatures for each backend module. Detailed business rules will be defined in Functional Design.

---

## Common Interfaces (Backend)

### ApiResponse\<T\>
Standard wrapper for all successful API responses:
- `data: T` — the response payload
- `message: string` — human-readable success message
- `timestamp: string` — ISO 8601 response timestamp

### PaginatedResponse\<T\>
Standard wrapper for paginated list endpoints:
- `data: T[]` — array of items for the current page
- `meta: { total: number, page: number, limit: number, totalPages: number }`

### ApiErrorResponse
Standard error response (all error endpoints):
- `statusCode: number` — HTTP status code
- `error: string` — error type (e.g., "Bad Request", "Unauthorized", "Forbidden")
- `message: string | string[]` — human-readable error description(s)
- `timestamp: string` — ISO 8601 error timestamp
- `path: string` — request path that caused the error

---

## AuthModule

### AuthController
- `POST /auth/login` → `login(loginDto: LoginDto): SessionResponse`
- `POST /auth/logout` → `logout(sessionId: string): void`
- `POST /auth/change-password` → `changePassword(userId: string, changePasswordDto: ChangePasswordDto): void`

### AuthService
- `validateCredentials(email: string, password: string): User`
- `createSession(user: User): SessionResponse`
- `invalidateSession(sessionId: string): void`
- `invalidateAllUserSessions(userId: string): void`
- `isPasswordChangeRequired(user: User): boolean`
- `trackLoginAttempt(email: string, success: boolean): void`
- `isAccountLocked(email: string): boolean`

---

## UsersModule

### UsersController
- `POST /users` → `registerUser(createUserDto: CreateUserDto): User` [Admin]
- `GET /users` → `listUsers(filter: UserFilterDto): PaginatedResponse<User>` [Admin]
- `GET /users/:id` → `getUser(id: string): User` [Admin]
- `PATCH /users/:id/deactivate` → `deactivateUser(id: string): void` [Admin]
- `PATCH /users/:id/role` → `changeUserRole(id: string, roleDto: ChangeRoleDto): void` [Admin]
- `GET /users/me` → `getProfile(): UserProfile` [Authenticated]

### UsersService
- `create(createUserDto: CreateUserDto): User`
- `findAll(filter: UserFilterDto): PaginatedResponse<User>`
- `findById(id: string): User`
- `findByEmail(email: string): User`
- `deactivate(id: string): void`
- `changeRole(id: string, newRole: Role): void`
- `updatePassword(id: string, hashedPassword: string): void`
- `clearPasswordChangeFlag(id: string): void`

---

## CampaignsModule

### CampaignsController
- `POST /campaigns` → `createCampaign(createDto: CreateCampaignDto): ApiResponse<Campaign>` [Admin]
- `GET /campaigns` → `listCampaigns(filter: CampaignFilterDto): PaginatedResponse<Campaign>` [Authenticated] *(use query params `?status=active` to filter by status)*
- `GET /campaigns/:id` → `getCampaign(id: string): ApiResponse<Campaign>` [Authenticated]

### CampaignsService
- `create(createDto: CreateCampaignDto): Campaign`
- `findAll(filter: CampaignFilterDto): PaginatedResponse<Campaign>` *(CampaignFilterDto includes optional `status` field)*
- `findById(id: string): Campaign`
- `transitionPhase(campaignId: string, newPhase: CampaignPhase): void`
- `checkAndTransitionCampaigns(): void` (scheduled cron)

---

## CategoriesModule

### CategoriesController
- `POST /categories` → `createCategory(createDto: CreateCategoryDto): ApiResponse<Category>` [Admin]
- `GET /categories` → `listCategories(activeOnly: boolean): ApiResponse<Category[]>` [Authenticated]
- `PUT /categories/:id` → `updateCategory(id: string, updateDto: UpdateCategoryDto): ApiResponse<Category>` [Admin]
- `PATCH /categories/:id/deactivate` → `deactivateCategory(id: string): ApiResponse<void>` [Admin]

### CategoriesService
- `create(createDto: CreateCategoryDto): Category`
- `findAll(activeOnly: boolean): Category[]`
- `update(id: string, updateDto: UpdateCategoryDto): Category`
- `deactivate(id: string): void`

---

## IdeasModule

### IdeasController
- `POST /ideas` → `submitIdea(createDto: CreateIdeaDto): ApiResponse<Idea>` [Employee]
- `POST /ideas/draft` → `saveDraft(draftDto: DraftIdeaDto): ApiResponse<Idea>` [Employee]
- `PUT /ideas/:id/draft` → `updateDraft(id: string, draftDto: DraftIdeaDto): ApiResponse<Idea>` [Employee]
- `POST /ideas/:id/submit` → `submitDraft(id: string): ApiResponse<Idea>` [Employee]
- `GET /ideas` → `listIdeas(filter: IdeaFilterDto): PaginatedResponse<Idea>` [Authenticated]
- `GET /ideas/my` → `listMyIdeas(userId: string): ApiResponse<Idea[]>` [Employee]
- `GET /ideas/:id` → `getIdea(id: string): ApiResponse<IdeaDetail>` [Authenticated]

### IdeasService
- `create(createDto: CreateIdeaDto, userId: string): Idea`
- `saveDraft(draftDto: DraftIdeaDto, userId: string): Idea`
- `updateDraft(id: string, draftDto: DraftIdeaDto, userId: string): Idea`
- `submitDraft(id: string, userId: string): Idea`
- `findAll(filter: IdeaFilterDto): PaginatedResponse<Idea>`
- `findByUser(userId: string): Idea[]`
- `findById(id: string): IdeaDetail`
- `validateCampaignActive(campaignId: string): void`

---

## EvaluationsModule

### EvaluationsController
- `POST /evaluations` → `submitEvaluation(createDto: CreateEvaluationDto): Evaluation` [PanelMember]
- `GET /evaluations/idea/:ideaId` → `getIdeaEvaluations(ideaId: string): EvaluationSummary` [Authenticated]
- `GET /evaluations/idea/:ideaId/breakdown` → `getEvaluatorBreakdown(ideaId: string): EvaluatorBreakdown[]` [Admin]

### EvaluationsService
- `create(createDto: CreateEvaluationDto, evaluatorId: string): Evaluation`
- `hasEvaluated(ideaId: string, evaluatorId: string): boolean`
- `getAggregatedScores(ideaId: string): EvaluationSummary`
- `getEvaluatorBreakdown(ideaId: string): EvaluatorBreakdown[]`
- `validateCampaignInEvaluation(campaignId: string): void`

---

## CommentsModule

### CommentsController
- `POST /comments` → `createComment(createDto: CreateCommentDto): Comment` [Authenticated]
- `GET /comments/idea/:ideaId` → `listComments(ideaId: string): Comment[]` [Authenticated]
- `DELETE /comments/:id` → `deleteComment(id: string): void` [Admin]

### CommentsService
- `create(createDto: CreateCommentDto, userId: string): Comment`
- `findByIdea(ideaId: string): Comment[]`
- `delete(id: string, adminId: string): void`

---

## DashboardModule

### DashboardController
- `GET /dashboard/campaign/:campaignId` → `getCampaignDashboard(campaignId: string): DashboardData` [Authenticated]
- `GET /dashboard/leaderboard/:campaignId` → `getLeaderboard(campaignId: string, sortBy?: string): LeaderboardEntry[]` [Authenticated]

### DashboardGateway (WebSocket)
- `handleConnection(client: Socket): void`
- `handleDisconnect(client: Socket): void`
- `broadcastDashboardUpdate(campaignId: string, data: DashboardData): void`
- `broadcastLeaderboardUpdate(campaignId: string, data: LeaderboardEntry[]): void`

### DashboardService
- `getCampaignDashboard(campaignId: string, userRole: Role): DashboardData`
- `getLeaderboard(campaignId: string, sortBy: string, userRole: Role): LeaderboardEntry[]`
- `calculateCompositeScore(feasibility: number, impact: number, innovation: number): number`

---

## AnalyticsModule

### AnalyticsController
- `GET /analytics/campaign/:campaignId` → `getCampaignAnalytics(campaignId: string): AnalyticsData` [Admin]
- `GET /analytics/campaign/:campaignId/export` → `exportCsv(campaignId: string): StreamableFile` [Admin]

### AnalyticsService
- `getCampaignAnalytics(campaignId: string): AnalyticsData`
- `generateCsvExport(campaignId: string): Buffer`

---

## RecognitionModule

### RecognitionController
- `GET /recognition` → `getRecognitionWall(): RecognitionEntry[]` [Authenticated]
- `GET /recognition/campaign/:campaignId` → `getCampaignRecognition(campaignId: string): RecognitionEntry[]` [Authenticated]
- `GET /recognition/:id/certificate-data` → `getCertificateData(id: string): CertificateData` [Authenticated]

### RecognitionService
- `identifyTopIdeas(campaignId: string): RecognitionEntry[]`
- `getRecognitionWall(): RecognitionEntry[]`
- `getCampaignRecognition(campaignId: string): RecognitionEntry[]`
- `getCertificateData(recognitionId: string): CertificateData`

---

## NotificationsModule

### NotificationsService
- `sendRecognitionEmail(recipient: User, recognition: RecognitionEntry): void`
- `sendBulkRecognitionEmails(campaignId: string): void`
- `logFailedDelivery(recipient: string, error: string): void`

---

## FileStorageModule

### FileStorageController
- `POST /files/upload` → `uploadFile(file: Express.Multer.File, ideaId: string): FileMetadata` [Employee]
- `GET /files/:id` → `getFileUrl(id: string): PresignedUrl` [Authenticated]

### FileStorageService
- `upload(file: Express.Multer.File, ideaId: string): FileMetadata`
- `getPresignedUrl(fileId: string): string`
- `validateFileType(mimetype: string): void`
- `validateFileSize(size: number): void`
- `deleteFile(fileId: string): void`

---

## Frontend Common Interfaces

### ApiResponse\<T\>
Mirrors backend ApiResponse — used by all query/mutation hooks:
- `data: T`
- `message: string`
- `timestamp: string`

### PaginatedResponse\<T\>
Mirrors backend PaginatedResponse:
- `data: T[]`
- `meta: { total: number, page: number, limit: number, totalPages: number }`

### ApiErrorResponse
Mirrors backend ApiErrorResponse — used in error handling:
- `statusCode: number`
- `error: string`
- `message: string | string[]`
- `timestamp: string`
- `path: string`

---

## Frontend Hooks (TanStack Query)

### useAuth
- `login(email: string, password: string): UseMutationResult`
- `logout(): UseMutationResult`
- `changePassword(currentPassword: string, newPassword: string): UseMutationResult`
- `user: User | null`
- `isAuthenticated: boolean`
- `requiresPasswordChange: boolean`

### useWebSocket
- `connect(campaignId: string): void`
- `disconnect(): void`
- `onDashboardUpdate(callback: (data: DashboardData) => void): void`
- `onLeaderboardUpdate(callback: (data: LeaderboardEntry[]) => void): void`

### Query Hooks (TanStack Query — useQuery wrappers)
- `useCampaigns(filter?: CampaignFilterDto): UseQueryResult<PaginatedResponse<Campaign>>`
- `useCampaign(id: string): UseQueryResult<ApiResponse<Campaign>>`
- `useIdeas(filter?: IdeaFilterDto): UseQueryResult<PaginatedResponse<Idea>>`
- `useMyIdeas(): UseQueryResult<ApiResponse<Idea[]>>`
- `useIdea(id: string): UseQueryResult<ApiResponse<IdeaDetail>>`
- `useComments(ideaId: string): UseQueryResult<ApiResponse<Comment[]>>`
- `useDashboard(campaignId: string): UseQueryResult<ApiResponse<DashboardData>>`
- `useLeaderboard(campaignId: string, sortBy?: string): UseQueryResult<ApiResponse<LeaderboardEntry[]>>`
- `useAnalytics(campaignId: string): UseQueryResult<ApiResponse<AnalyticsData>>`
- `useRecognitionWall(): UseQueryResult<ApiResponse<RecognitionEntry[]>>`
- `useUsers(filter?: UserFilterDto): UseQueryResult<PaginatedResponse<User>>`
- `useCategories(activeOnly?: boolean): UseQueryResult<ApiResponse<Category[]>>`

### Mutation Hooks (TanStack Query — useMutation wrappers)
- `useSubmitIdea(): UseMutationResult<ApiResponse<Idea>, ApiErrorResponse, CreateIdeaDto>`
- `useSaveDraft(): UseMutationResult<ApiResponse<Idea>, ApiErrorResponse, DraftIdeaDto>`
- `useUpdateDraft(id: string): UseMutationResult<ApiResponse<Idea>, ApiErrorResponse, DraftIdeaDto>`
- `useSubmitDraft(id: string): UseMutationResult<ApiResponse<Idea>, ApiErrorResponse>`
- `useSubmitEvaluation(): UseMutationResult<ApiResponse<Evaluation>, ApiErrorResponse, CreateEvaluationDto>`
- `useCreateComment(): UseMutationResult<ApiResponse<Comment>, ApiErrorResponse, CreateCommentDto>`
- `useRegisterUser(): UseMutationResult<ApiResponse<User>, ApiErrorResponse, CreateUserDto>`
- `useDeactivateUser(id: string): UseMutationResult<ApiResponse<void>, ApiErrorResponse>`
- `useChangeUserRole(id: string): UseMutationResult<ApiResponse<void>, ApiErrorResponse, ChangeRoleDto>`
- `useCreateCampaign(): UseMutationResult<ApiResponse<Campaign>, ApiErrorResponse, CreateCampaignDto>`
- `useCreateCategory(): UseMutationResult<ApiResponse<Category>, ApiErrorResponse, CreateCategoryDto>`
- `useUpdateCategory(id: string): UseMutationResult<ApiResponse<Category>, ApiErrorResponse, UpdateCategoryDto>`

### API Client (Axios)
- Centralized Axios instance with interceptors for auth headers, error transformation to ApiErrorResponse, and base URL configuration
- TanStack QueryClient configured with default error handling and stale time
