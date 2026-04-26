import { useState, useMemo } from 'react';
import { useParams } from 'react-router-dom';
import PageHeader from '@/shared/components/PageHeader';
import DimensionFilter from '@/features/dashboard/components/DimensionFilter';
import LiveIndicator from '@/features/dashboard/components/LiveIndicator';
import LeaderboardRow from '@/features/dashboard/components/LeaderboardRow';
import { mockLeaderboardData, mockDashboardData } from '@/mocks';

export default function LeaderboardPage() {
  const { campaignId } = useParams<{ campaignId: string }>();
  const [sortBy, setSortBy] = useState('composite');

  const entries = campaignId ? mockLeaderboardData[campaignId] ?? [] : [];
  const dashData = campaignId ? mockDashboardData[campaignId] : undefined;
  const campaignName = dashData?.campaignName ?? 'Leaderboard';

  const sorted = useMemo(() => {
    return [...entries].sort((a, b) => {
      switch (sortBy) {
        case 'feasibility':
          return b.feasibilityAvg - a.feasibilityAvg;
        case 'impact':
          return b.impactAvg - a.impactAvg;
        case 'innovation':
          return b.innovationAvg - a.innovationAvg;
        default:
          return b.compositeScore - a.compositeScore;
      }
    });
  }, [entries, sortBy]);

  return (
    <div>
      <PageHeader
        title={campaignName}
        actions={
          <div className="flex items-center gap-4">
            <DimensionFilter value={sortBy} onChange={setSortBy} />
            <LiveIndicator />
          </div>
        }
      />

      <div className="overflow-x-auto" data-testid="leaderboard-table">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Rank</th>
              <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Title</th>
              <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Category</th>
              <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Submitter</th>
              <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Feasibility</th>
              <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Impact</th>
              <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Innovation</th>
              <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Composite</th>
              <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Evaluations</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {sorted.map((entry, idx) => (
              <LeaderboardRow key={entry.ideaId} entry={{ ...entry, rank: idx + 1 }} />
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
