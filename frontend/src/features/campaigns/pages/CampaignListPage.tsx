import { useNavigate } from 'react-router-dom';
import PageHeader from '@/shared/components/PageHeader';
import { useAuth } from '@/hooks/useAuth';
import { mockCampaigns } from '@/mocks';
import { Role, CampaignPhase } from '@/types';
import CampaignCard from '@/features/campaigns/components/CampaignCard';

export default function CampaignListPage() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const filteredCampaigns = mockCampaigns.filter((c) => {
    if (!user) return false;
    switch (user.role) {
      case Role.EMPLOYEE:
        return c.phase === CampaignPhase.ACTIVE;
      case Role.PANEL_MEMBER:
        return c.phase === CampaignPhase.ACTIVE || c.phase === CampaignPhase.EVALUATION;
      case Role.ADMIN:
        return true;
      default:
        return false;
    }
  });

  return (
    <section data-testid="campaign-list-page">
      <PageHeader
        title="Campaigns"
        actions={
          user?.role === Role.ADMIN ? (
            <button
              onClick={() => navigate('/campaigns/create')}
              className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
              data-testid="create-campaign-button"
            >
              Create Campaign
            </button>
          ) : undefined
        }
      />

      {filteredCampaigns.length === 0 ? (
        <p className="text-gray-500 text-sm" data-testid="no-campaigns-message">
          No campaigns available.
        </p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" data-testid="campaign-grid">
          {filteredCampaigns.map((campaign) => (
            <CampaignCard key={campaign.id} campaign={campaign} />
          ))}
        </div>
      )}
    </section>
  );
}
