import clsx from 'clsx';
import { format } from 'date-fns';
import { CampaignPhase } from '@/types';
import type { Campaign } from '@/types';

interface CampaignTimelineProps {
  campaign: Campaign;
}

const phases = [
  CampaignPhase.DRAFT,
  CampaignPhase.ACTIVE,
  CampaignPhase.EVALUATION,
  CampaignPhase.CLOSED,
] as const;

const phaseOrder: Record<CampaignPhase, number> = {
  [CampaignPhase.DRAFT]: 0,
  [CampaignPhase.ACTIVE]: 1,
  [CampaignPhase.EVALUATION]: 2,
  [CampaignPhase.CLOSED]: 3,
};

function getPhaseDate(campaign: Campaign, phase: CampaignPhase): string | null {
  switch (phase) {
    case CampaignPhase.DRAFT:
      return campaign.createdAt;
    case CampaignPhase.ACTIVE:
      return campaign.activeStartDate;
    case CampaignPhase.EVALUATION:
      return campaign.evaluationStartDate;
    case CampaignPhase.CLOSED:
      return campaign.closedDate;
    default:
      return null;
  }
}

export default function CampaignTimeline({ campaign }: CampaignTimelineProps) {
  const currentIndex = phaseOrder[campaign.phase];

  return (
    <nav aria-label="Campaign timeline" data-testid="campaign-timeline">
      <ol className="flex items-center w-full">
        {phases.map((phase, index) => {
          const isPast = index < currentIndex;
          const isCurrent = index === currentIndex;
          const dateStr = getPhaseDate(campaign, phase);

          return (
            <li key={phase} className="flex-1 flex flex-col items-center relative">
              {/* Connector line */}
              {index > 0 && (
                <div
                  className={clsx(
                    'absolute top-4 right-1/2 w-full h-0.5',
                    isPast || isCurrent ? 'bg-blue-500' : 'bg-gray-300',
                  )}
                  style={{ zIndex: 0 }}
                />
              )}

              {/* Step circle */}
              <div
                className={clsx(
                  'relative z-10 flex items-center justify-center w-8 h-8 rounded-full text-xs font-medium',
                  isPast && 'bg-green-500 text-white',
                  isCurrent && 'bg-blue-600 text-white',
                  !isPast && !isCurrent && 'bg-gray-300 text-gray-600',
                )}
                data-testid={`timeline-step-${phase.toLowerCase()}`}
              >
                {isPast ? '✓' : index + 1}
              </div>

              {/* Label */}
              <span
                className={clsx(
                  'mt-1 text-xs font-medium',
                  isCurrent ? 'text-blue-600' : isPast ? 'text-green-600' : 'text-gray-500',
                )}
              >
                {phase}
              </span>

              {/* Date */}
              {dateStr && (
                <span className="text-[10px] text-gray-400 mt-0.5">
                  {format(new Date(dateStr), 'MMM d, yyyy')}
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
