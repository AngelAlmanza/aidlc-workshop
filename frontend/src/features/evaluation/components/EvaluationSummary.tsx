import type { EvaluationSummary as EvaluationSummaryType } from '@/types';

interface EvaluationSummaryProps {
  summary: EvaluationSummaryType;
}

export default function EvaluationSummary({ summary }: EvaluationSummaryProps) {
  return (
    <div className="bg-blue-50 rounded-lg p-4" data-testid="evaluation-summary">
      <h3 className="text-sm font-semibold text-gray-900 mb-3">Evaluation Summary</h3>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
        <div>
          <p className="text-gray-500">Feasibility</p>
          <p className="font-medium">{summary.averageFeasibility.toFixed(1)}</p>
        </div>
        <div>
          <p className="text-gray-500">Impact</p>
          <p className="font-medium">{summary.averageImpact.toFixed(1)}</p>
        </div>
        <div>
          <p className="text-gray-500">Innovation</p>
          <p className="font-medium">{summary.averageInnovation.toFixed(1)}</p>
        </div>
        <div>
          <p className="text-gray-500">Composite</p>
          <p className="font-semibold text-blue-600">{summary.compositeScore.toFixed(1)}</p>
        </div>
      </div>
      <p className="text-xs text-gray-400 mt-2">{summary.evaluationCount} evaluation(s)</p>
    </div>
  );
}
