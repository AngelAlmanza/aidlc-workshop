import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { mockCampaigns } from '@/mocks';
import { Role, CampaignPhase } from '@/types';
import CampaignStatusBadge from '@/features/campaigns/components/CampaignStatusBadge';
import CampaignTimeline from '@/features/campaigns/components/CampaignTimeline';

export default function CampaignDetailPage() {
  const { campaignId } = useParams<{ campaignId: string }>();
  const { user } = useAuth();
  const navigate = useNavigate();

  const campaign = mockCampaigns.find((c) => c.id === campaignId);

  if (!campaign) {
    return (
      <div className="text-center py-12" data-testid="campaign-not-found">
        <p className="text-gray-500 text-lg">Campaign not found</p>
      </div>
    );
  }

  return (
    <article className="space-y-6" data-testid="campaign-detail-page">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{campaign.name}</h1>
          <div className="mt-2">
            <CampaignStatusBadge phase={campaign.phase} />
          </div>
        </div>
        <div className="flex gap-2">
          {campaign.phase === CampaignPhase.ACTIVE && user?.role === Role.EMPLOYEE && (
            <button
              onClick={() => navigate(`/ideas/submit?campaignId=${campaign.id}`)}
              className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
              data-testid="submit-idea-button"
            >
              Submit Idea
            </button>
          )}
          {campaign.phase === CampaignPhase.EVALUATION && user?.role === Role.PANEL_MEMBER && (
            <button
              onClick={() => navigate(`/evaluation?campaignId=${campaign.id}`)}
              className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
              data-testid="evaluate-ideas-button"
            >
              Evaluate Ideas
            </button>
          )}
          {(campaign.phase === CampaignPhase.EVALUATION || campaign.phase === CampaignPhase.CLOSED) && (
            <button
              onClick={() => navigate(`/dashboard?campaignId=${campaign.id}`)}
              className="rounded-md bg-gray-600 px-4 py-2 text-sm font-medium text-white hover:bg-gray-700"
              data-testid="view-dashboard-button"
            >
              View Dashboard
            </button>
          )}
        </div>
      </div>

      <p className="text-gray-700">{campaign.description}</p>

      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Timeline</h2>
        <CampaignTimeline campaign={campaign} />
      </div>

      <div>
        <h2 className="text-lg font-semibold text-gray-900 mb-2">Categories</h2>
        <div className="flex flex-wrap gap-2">
          {campaign.categories.map((cat) => (
            <span
              key={cat.id}
              className="inline-block rounded-full bg-gray-100 px-3 py-1 text-xs font-medium text-gray-700"
              data-testid={`campaign-category-badge-${cat.id}`}
            >
              {cat.name}
            </span>
          ))}
        </div>
      </div>
    </article>
  );
}
