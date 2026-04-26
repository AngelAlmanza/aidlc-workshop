import { RecognitionBadge } from '@/types';

interface BadgeIconProps {
  badge: RecognitionBadge;
  size?: 'sm' | 'md' | 'lg';
}

const sizeMap = {
  sm: 'h-8 w-8',
  md: 'h-12 w-12',
  lg: 'h-16 w-16',
};

const colorMap: Record<RecognitionBadge, string> = {
  [RecognitionBadge.GOLD]: '#FFD700',
  [RecognitionBadge.SILVER]: '#C0C0C0',
  [RecognitionBadge.BRONZE]: '#CD7F32',
};

const rankMap: Record<RecognitionBadge, number> = {
  [RecognitionBadge.GOLD]: 1,
  [RecognitionBadge.SILVER]: 2,
  [RecognitionBadge.BRONZE]: 3,
};

export default function BadgeIcon({ badge, size = 'md' }: BadgeIconProps) {
  const color = colorMap[badge];
  const rank = rankMap[badge];
  const gradientId = `badge-gradient-${badge.toLowerCase()}`;

  return (
    <svg
      className={sizeMap[size]}
      viewBox="0 0 48 48"
      data-testid={`badge-icon-${badge.toLowerCase()}`}
      role="img"
      aria-label={`${badge} badge - Rank ${rank}`}
    >
      <defs>
        <radialGradient id={gradientId} cx="40%" cy="35%" r="60%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.6" />
          <stop offset="50%" stopColor={color} stopOpacity="1" />
          <stop offset="100%" stopColor={color} stopOpacity="0.7" />
        </radialGradient>
      </defs>
      <circle
        cx="24"
        cy="24"
        r="22"
        fill={`url(#${gradientId})`}
        stroke={color}
        strokeWidth="2"
      />
      <text
        x="24"
        y="24"
        textAnchor="middle"
        dominantBaseline="central"
        fontSize="18"
        fontWeight="bold"
        fill="#FFFFFF"
        stroke="#00000033"
        strokeWidth="0.5"
      >
        {rank}
      </text>
    </svg>
  );
}
