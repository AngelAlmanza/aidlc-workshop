import clsx from 'clsx';
import { ScoreCategory } from '@/types';

interface ScoreBadgeProps {
  score: ScoreCategory;
}

const badgeStyles: Record<ScoreCategory, string> = {
  [ScoreCategory.LOW]: 'bg-red-100 text-red-700',
  [ScoreCategory.MEDIUM]: 'bg-yellow-100 text-yellow-700',
  [ScoreCategory.HIGH]: 'bg-green-100 text-green-700',
};

export default function ScoreBadge({ score }: ScoreBadgeProps) {
  return (
    <span
      data-testid={`score-badge-${score.toLowerCase()}`}
      className={clsx(
        'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium',
        badgeStyles[score],
      )}
    >
      {score}
    </span>
  );
}
