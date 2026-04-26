import clsx from 'clsx';
import { CampaignPhase } from '@/types';

interface CampaignStatusBadgeProps {
  phase: CampaignPhase;
}

const phaseStyles: Record<CampaignPhase, string> = {
  [CampaignPhase.DRAFT]: 'bg-gray-100 text-gray-700',
  [CampaignPhase.ACTIVE]: 'bg-green-100 text-green-700',
  [CampaignPhase.EVALUATION]: 'bg-blue-100 text-blue-700',
  [CampaignPhase.CLOSED]: 'bg-red-100 text-red-700',
};

export default function CampaignStatusBadge({ phase }: CampaignStatusBadgeProps) {
  return (
    <span
      className={clsx('inline-block rounded-full px-2.5 py-0.5 text-xs font-medium', phaseStyles[phase])}
      data-testid="campaign-status-badge"
    >
      {phase}
    </span>
  );
}
