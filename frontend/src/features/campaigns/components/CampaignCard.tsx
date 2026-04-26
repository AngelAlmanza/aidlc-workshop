import { useNavigate } from 'react-router-dom';
import { formatDistanceToNow } from 'date-fns';
import { CampaignPhase } from '@/types';
import type { Campaign } from '@/types';
import CampaignStatusBadge from '@/features/campaigns/components/CampaignStatusBadge';

interface CampaignCardProps {
  campaign: Campaign;
}

export default function CampaignCard({ campaign }: CampaignCardProps) {
  const navigate = useNavigate();
  const truncatedDescription =
    campaign.description.length > 150
      ? campaign.description.slice(0, 150) + '...'
      : campaign.description;

  return (
    <article
      className="bg-white rounded-lg shadow-sm border border-gray-200 p-5 cursor-pointer hover:shadow-md transition-shadow"
      onClick={() => navigate(`/campaigns/${campaign.id}`)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          navigate(`/campaigns/${campaign.id}`);
        }
      }}
      data-testid={`campaign-card-${campaign.id}`}
    >
      <div className="flex items-start justify-between mb-2">
        <h3 className="text-lg font-semibold text-gray-900">{campaign.name}</h3>
        <CampaignStatusBadge phase={campaign.phase} />
      </div>
      <p className="text-sm text-gray-600 mb-3">{truncatedDescription}</p>
      {campaign.phase === CampaignPhase.ACTIVE && (
        <p className="text-xs text-green-600 font-medium" data-testid="campaign-remaining-time">
          Closes {formatDistanceToNow(new Date(campaign.evaluationStartDate), { addSuffix: true })}
        </p>
      )}
    </article>
  );
}
