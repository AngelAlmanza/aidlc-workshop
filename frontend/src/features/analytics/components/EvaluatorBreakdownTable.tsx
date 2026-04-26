import ScoreBadge from '@/features/evaluation/components/ScoreBadge';
import type { EvaluatorBreakdown } from '@/types';

interface EvaluatorBreakdownTableProps {
  data: EvaluatorBreakdown[];
  ideaTitle: string;
}

export default function EvaluatorBreakdownTable({ data, ideaTitle }: EvaluatorBreakdownTableProps) {
  return (
    <div data-testid="evaluator-breakdown-table" className="bg-white rounded-lg border border-gray-200">
      <div className="px-4 py-3 border-b border-gray-200">
        <h3 className="text-sm font-semibold text-gray-900">
          Evaluator Breakdown — <span className="text-primary-600">{ideaTitle}</span>
        </h3>
      </div>
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Evaluator</th>
              <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Feasibility</th>
              <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Impact</th>
              <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Innovation</th>
              <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Comment</th>
              <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {data.map((row) => (
              <tr key={row.evaluatorId} data-testid={`breakdown-row-${row.evaluatorId}`}>
                <td className="px-4 py-3 text-sm font-medium text-gray-900">{row.evaluatorName}</td>
                <td className="px-4 py-3"><ScoreBadge score={row.feasibility} /></td>
                <td className="px-4 py-3"><ScoreBadge score={row.impact} /></td>
                <td className="px-4 py-3"><ScoreBadge score={row.innovation} /></td>
                <td className="px-4 py-3 text-sm text-gray-600 max-w-xs truncate">{row.comment ?? '—'}</td>
                <td className="px-4 py-3 text-sm text-gray-500">{new Date(row.createdAt).toLocaleDateString()}</td>
              </tr>
            ))}
            {data.length === 0 && (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-sm text-gray-500">
                  No evaluator breakdown data available.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
