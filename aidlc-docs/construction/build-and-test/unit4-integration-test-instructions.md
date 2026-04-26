# Integration Test Instructions — Unit 4: Frontend — UI Design and Layout

## Overview
Unit 4 uses mock data exclusively — no backend API integration. Integration testing between frontend and backend is deferred to Unit 5.

## Unit 4 Integration Points (Mock Only)

### Frontend ↔ Mock Data Layer
All pages consume data from `src/mocks/` files. Verify that:
- Mock data types match the TypeScript interfaces in `src/types/`
- All pages render without runtime errors using mock data
- Navigation between pages preserves auth context state

### Cross-Feature Component Integration
| Consumer Page | Imported Components | Verify |
|---|---|---|
| IdeaDetailPage | SafeHtml, AttachmentViewer, EvaluationSummary, CommentList, CommentForm | All render correctly together |
| DashboardPage | ScoreTable, CompositeScoreChart, LiveIndicator | Chart renders, table sorts |
| AnalyticsPage | BarChart, RadarChart, EvaluatorBreakdownTable, ExportButton | Charts render, idea selection works |
| RecognitionWallPage | RecognitionCard, BadgeIcon, CertificatePreviewModal | Modal opens/closes, badges render |
| UserManagementPage | UserTable, UserForm, Pagination, ConfirmDialog | Modal opens, confirm dialog works |

### Manual Integration Verification
```bash
cd frontend
npm run dev
```

1. Log in as Employee → navigate through Campaigns → Campaign Detail → Submit Idea → My Ideas → Idea Detail
2. Switch to Panel Member (DevToolbar) → Evaluation Pool → Evaluate Idea → Submit score → See summary
3. Switch to Admin → Dashboard → Leaderboard → Analytics → Recognition Wall → User Management → Categories → Settings
4. Verify no console errors during navigation

## Deferred to Unit 5
- Frontend ↔ Backend API integration (Axios + TanStack Query)
- WebSocket integration for real-time dashboard updates
- File upload integration with backend FileStorageModule
- Authentication session integration with backend AuthModule
