import { useParams, Link, useLocation } from 'react-router-dom';
import clsx from 'clsx';
import PageHeader from '@/shared/components/PageHeader';
import ScoreTable from '@/features/dashboard/components/ScoreTable';
import LiveIndicator from '@/features/dashboard/components/LiveIndicator';
import CompositeScoreChart from '@/features/dashboard/components/CompositeScoreChart';
import { useAuth } from '@/hooks/useAuth';
import { mockDashboardData } from '@/mocks';
import { Role } from '@/types';

export default function DashboardPage() {
  const { campaignId } = useParams<{ campaignId: string }>();
  const { user } = useAuth();
  const location = useLocation();

  const data = campaignId ? mockDashboardData[campaignId] : undefined;

  if (!data) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500">Dashboard data not found.</p>
      </div>
    );
  }

  const userRole = user?.role ?? Role.EMPLOYEE;
  const isLeaderboard = location.pathname.includes('/leaderboard');

  return (
    <div>
      <PageHeader
        title={data.campaignName}
        actions={<LiveIndicator />}
      />

      {/* Tab navigation */}
      <nav className="flex gap-1 mb-6 border-b border-gray-200" data-testid="dashboard-tabs">
        <Link
          to={`/dashboard/${campaignId}`}
          data-testid="tab-dashboard"
          className={clsx(
            'px-4 py-2 text-sm font-medium border-b-2 -mb-px transition-colors',
            !isLeaderboard
              ? 'border-primary-600 text-primary-600'
              : 'border-transparent text-gray-500 hover:text-gray-700',
          )}
        >
          Dashboard
        </Link>
        <Link
          to={`/dashboard/${campaignId}/leaderboard`}
          data-testid="tab-leaderboard"
          className={clsx(
            'px-4 py-2 text-sm font-medium border-b-2 -mb-px transition-colors',
            isLeaderboard
              ? 'border-primary-600 text-primary-600'
              : 'border-transparent text-gray-500 hover:text-gray-700',
          )}
        >
          Leaderboard
        </Link>
      </nav>

      <div className="space-y-6">
        <div className="grid grid-cols-3 gap-4">
          <div className="bg-white rounded-lg border border-gray-200 p-4 text-center">
            <p className="text-sm text-gray-500">Total Ideas</p>
            <p className="text-2xl font-bold text-gray-900">{data.totalIdeas}</p>
          </div>
          <div className="bg-white rounded-lg border border-gray-200 p-4 text-center">
            <p className="text-sm text-gray-500">Total Evaluations</p>
            <p className="text-2xl font-bold text-gray-900">{data.totalEvaluations}</p>
          </div>
          <div className="bg-white rounded-lg border border-gray-200 p-4 text-center">
            <p className="text-sm text-gray-500">Phase</p>
            <p className="text-2xl font-bold text-gray-900">{data.campaignPhase}</p>
          </div>
        </div>

        <CompositeScoreChart data={data.ideas} />

        <ScoreTable
          data={data.ideas}
          userRole={userRole}
          campaignPhase={data.campaignPhase}
        />
      </div>
    </div>
  );
}
