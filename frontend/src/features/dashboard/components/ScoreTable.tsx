import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import clsx from 'clsx';
import { Role, CampaignPhase } from '@/types';
import type { DashboardIdeaEntry } from '@/types';

interface ScoreTableProps {
  data: DashboardIdeaEntry[];
  userRole: Role;
  campaignPhase: CampaignPhase;
}

type SortColumn =
  | 'rank'
  | 'title'
  | 'category'
  | 'submitterName'
  | 'averageFeasibility'
  | 'averageImpact'
  | 'averageInnovation'
  | 'compositeScore'
  | 'evaluationCount';

type SortDirection = 'asc' | 'desc';

const columns: { key: SortColumn; label: string; isScore?: boolean }[] = [
  { key: 'rank', label: 'Rank' },
  { key: 'title', label: 'Title' },
  { key: 'category', label: 'Category' },
  { key: 'submitterName', label: 'Submitter' },
  { key: 'averageFeasibility', label: 'Feasibility', isScore: true },
  { key: 'averageImpact', label: 'Impact', isScore: true },
  { key: 'averageInnovation', label: 'Innovation', isScore: true },
  { key: 'compositeScore', label: 'Composite', isScore: true },
  { key: 'evaluationCount', label: 'Evaluations' },
];

export default function ScoreTable({ data, userRole, campaignPhase }: ScoreTableProps) {
  const navigate = useNavigate();
  const [sortColumn, setSortColumn] = useState<SortColumn>('compositeScore');
  const [sortDirection, setSortDirection] = useState<SortDirection>('desc');

  const scoresVisible = !(userRole === Role.EMPLOYEE && campaignPhase !== CampaignPhase.CLOSED);

  const sorted = useMemo(() => {
    const items = data.map((item, idx) => ({ ...item, rank: idx + 1 }));
    return [...items].sort((a, b) => {
      const aVal = a[sortColumn as keyof typeof a];
      const bVal = b[sortColumn as keyof typeof b];
      if (typeof aVal === 'number' && typeof bVal === 'number') {
        return sortDirection === 'asc' ? aVal - bVal : bVal - aVal;
      }
      const aStr = String(aVal);
      const bStr = String(bVal);
      return sortDirection === 'asc' ? aStr.localeCompare(bStr) : bStr.localeCompare(aStr);
    });
  }, [data, sortColumn, sortDirection]);

  const handleSort = (col: SortColumn) => {
    if (sortColumn === col) {
      setSortDirection((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortColumn(col);
      setSortDirection('desc');
    }
  };

  return (
    <div className="overflow-x-auto" data-testid="score-table">
      <table className="min-w-full divide-y divide-gray-200">
        <thead className="bg-gray-50">
          <tr>
            {columns.map((col) => (
              <th
                key={col.key}
                scope="col"
                onClick={() => handleSort(col.key)}
                data-testid={`sort-${col.key}`}
                className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:text-gray-700 select-none"
              >
                <span className="inline-flex items-center gap-1">
                  {col.label}
                  {sortColumn === col.key && (
                    <span>{sortDirection === 'asc' ? '↑' : '↓'}</span>
                  )}
                </span>
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-200">
          {sorted.map((row, idx) => (
            <tr
              key={row.ideaId}
              onClick={() => navigate(`/ideas/${row.ideaId}`)}
              data-testid={`score-row-${row.ideaId}`}
              className="cursor-pointer hover:bg-gray-50 transition-colors"
            >
              <td className="px-4 py-3 text-sm font-bold text-gray-900">{idx + 1}</td>
              <td className="px-4 py-3 text-sm font-medium text-gray-900">{row.title}</td>
              <td className="px-4 py-3 text-sm text-gray-600">{row.category}</td>
              <td className="px-4 py-3 text-sm text-gray-600">{row.submitterName}</td>
              <td className="px-4 py-3 text-sm text-gray-700">
                {scoresVisible ? row.averageFeasibility.toFixed(1) : '—'}
              </td>
              <td className="px-4 py-3 text-sm text-gray-700">
                {scoresVisible ? row.averageImpact.toFixed(1) : '—'}
              </td>
              <td className="px-4 py-3 text-sm text-gray-700">
                {scoresVisible ? row.averageInnovation.toFixed(1) : '—'}
              </td>
              <td className={clsx('px-4 py-3 text-sm', scoresVisible ? 'font-semibold text-primary-700' : 'text-gray-700')}>
                {scoresVisible ? row.compositeScore.toFixed(2) : '—'}
              </td>
              <td className="px-4 py-3 text-sm text-gray-600">{row.evaluationCount}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
