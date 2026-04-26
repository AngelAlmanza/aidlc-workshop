import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import ErrorBoundary from '@/shared/components/ErrorBoundary';
import { AuthProvider } from '@/context/AuthContext';
import { ToastProvider, useToast } from '@/context/ToastContext';
import ToastContainer from '@/shared/components/ToastContainer';
import DevToolbar from '@/shared/components/DevToolbar';
import AuthRoute from '@/shared/components/AuthRoute';
import RoleBasedRoute from '@/shared/components/RoleBasedRoute';
import PageLayout from '@/shared/components/PageLayout';
import { Role } from '@/types';

// Auth
import LoginPage from '@/features/auth/pages/LoginPage';
import ChangePasswordPage from '@/features/auth/pages/ChangePasswordPage';

// Campaigns
import CampaignListPage from '@/features/campaigns/pages/CampaignListPage';
import CampaignDetailPage from '@/features/campaigns/pages/CampaignDetailPage';
import CreateCampaignPage from '@/features/campaigns/pages/CreateCampaignPage';

// Ideas
import SubmitIdeaPage from '@/features/ideas/pages/SubmitIdeaPage';
import MyIdeasPage from '@/features/ideas/pages/MyIdeasPage';
import IdeaDetailPage from '@/features/ideas/pages/IdeaDetailPage';

// Evaluation
import EvaluationPoolPage from '@/features/evaluation/pages/EvaluationPoolPage';
import EvaluateIdeaPage from '@/features/evaluation/pages/EvaluateIdeaPage';

// Dashboard
import DashboardPage from '@/features/dashboard/pages/DashboardPage';
import LeaderboardPage from '@/features/dashboard/pages/LeaderboardPage';

// Analytics
import AnalyticsPage from '@/features/analytics/pages/AnalyticsPage';

// Recognition
import RecognitionWallPage from '@/features/recognition/pages/RecognitionWallPage';

// Admin
import UserManagementPage from '@/features/admin/pages/UserManagementPage';
import CategoryManagementPage from '@/features/admin/pages/CategoryManagementPage';
import SettingsPage from '@/features/admin/pages/SettingsPage';

function ToastLayer() {
  const { toasts, dismiss } = useToast();
  return <ToastContainer toasts={toasts} onDismiss={dismiss} />;
}

export default function App() {
  return (
    <BrowserRouter>
      <ErrorBoundary>
        <AuthProvider>
          <ToastProvider>
            <Routes>
              {/* Public */}
              <Route path="/login" element={<LoginPage />} />

              {/* Password change (auth required, no role check) */}
              <Route element={<AuthRoute />}>
                <Route path="/change-password" element={<ChangePasswordPage />} />
              </Route>

              {/* Authenticated + Layout */}
              <Route element={<AuthRoute />}>
                <Route element={<PageLayout />}>
                  {/* All roles */}
                  <Route path="/campaigns" element={<CampaignListPage />} />
                  <Route path="/campaigns/:campaignId" element={<CampaignDetailPage />} />
                  <Route path="/dashboard/:campaignId" element={<DashboardPage />} />
                  <Route path="/leaderboard/:campaignId" element={<LeaderboardPage />} />
                  <Route path="/recognition" element={<RecognitionWallPage />} />
                  <Route path="/ideas/:ideaId" element={<IdeaDetailPage />} />

                  {/* Employee only */}
                  <Route element={<RoleBasedRoute allowedRoles={[Role.EMPLOYEE]} />}>
                    <Route path="/ideas/submit" element={<SubmitIdeaPage />} />
                    <Route path="/ideas/my" element={<MyIdeasPage />} />
                  </Route>

                  {/* Panel Member only */}
                  <Route element={<RoleBasedRoute allowedRoles={[Role.PANEL_MEMBER]} />}>
                    <Route path="/evaluation" element={<EvaluationPoolPage />} />
                    <Route path="/evaluation/:ideaId" element={<EvaluateIdeaPage />} />
                  </Route>

                  {/* Admin only */}
                  <Route element={<RoleBasedRoute allowedRoles={[Role.ADMIN]} />}>
                    <Route path="/campaigns/create" element={<CreateCampaignPage />} />
                    <Route path="/analytics/:campaignId" element={<AnalyticsPage />} />
                    <Route path="/admin/users" element={<UserManagementPage />} />
                    <Route path="/admin/categories" element={<CategoryManagementPage />} />
                    <Route path="/admin/settings" element={<SettingsPage />} />
                  </Route>

                  {/* Catch-all */}
                  <Route path="/" element={<Navigate to="/campaigns" replace />} />
                  <Route path="*" element={<Navigate to="/campaigns" replace />} />
                </Route>
              </Route>
            </Routes>
            <ToastLayer />
            <DevToolbar />
          </ToastProvider>
        </AuthProvider>
      </ErrorBoundary>
    </BrowserRouter>
  );
}
