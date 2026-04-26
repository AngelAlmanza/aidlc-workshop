import { useNavigate } from 'react-router-dom';
import clsx from 'clsx';
import type { LeaderboardEntry } from '@/types';

interface LeaderboardRowProps {
  entry: LeaderboardEntry;
}

export default function LeaderboardRow({ entry }: LeaderboardRowProps) {
  const navigate = useNavigate();

  return (
    <tr
      onClick={() => navigate(`/ideas/${entry.ideaId}`)}
      data-testid={`leaderboard-row-${entry.rank}`}
      className={clsx(
        'cursor-pointer hover:bg-gray-50 transition-colors',
        entry.rank === 1 && 'border-l-4 border-[#FFD700]',
        entry.rank === 2 && 'border-l-4 border-[#C0C0C0]',
        entry.rank === 3 && 'border-l-4 border-[#CD7F32]',
      )}
    >
      <td className="px-4 py-3 text-sm font-bold text-gray-900">{entry.rank}</td>
      <td className="px-4 py-3 text-sm font-medium text-gray-900">{entry.title}</td>
      <td className="px-4 py-3 text-sm text-gray-600">{entry.category}</td>
      <td className="px-4 py-3 text-sm text-gray-600">{entry.submitterName}</td>
      <td className="px-4 py-3 text-sm text-gray-700">{entry.feasibilityAvg.toFixed(1)}</td>
      <td className="px-4 py-3 text-sm text-gray-700">{entry.impactAvg.toFixed(1)}</td>
      <td className="px-4 py-3 text-sm text-gray-700">{entry.innovationAvg.toFixed(1)}</td>
      <td className="px-4 py-3 text-sm font-semibold text-primary-700">
        {entry.compositeScore.toFixed(2)}
      </td>
      <td className="px-4 py-3 text-sm text-gray-600">{entry.evaluationCount}</td>
    </tr>
  );
}
