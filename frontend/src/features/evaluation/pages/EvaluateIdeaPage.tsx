import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import PageHeader from '@/shared/components/PageHeader';
import SafeHtml from '@/shared/components/SafeHtml';
import ScoringForm from '@/features/evaluation/components/ScoringForm';
import EvaluationSummaryComponent from '@/features/evaluation/components/EvaluationSummary';
import { mockIdeas } from '@/mocks';
import type { CreateEvaluationDto, EvaluationSummary } from '@/types';
import { ScoreCategory } from '@/types';

const scoreToNumber: Record<ScoreCategory, number> = {
  [ScoreCategory.LOW]: 1,
  [ScoreCategory.MEDIUM]: 2,
  [ScoreCategory.HIGH]: 3,
};

export default function EvaluateIdeaPage() {
  const { ideaId } = useParams<{ ideaId: string }>();
  const navigate = useNavigate();
  const idea = mockIdeas.find((i) => i.id === ideaId);

  const [submitted, setSubmitted] = useState(false);
  const [summary, setSummary] = useState<EvaluationSummary | null>(null);

  if (!idea) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500">Idea not found.</p>
        <button
          onClick={() => navigate('/evaluation')}
          data-testid="back-to-pool"
          className="mt-4 text-primary-600 hover:underline text-sm"
        >
          Back to Evaluation Pool
        </button>
      </div>
    );
  }

  const handleSubmit = (dto: CreateEvaluationDto) => {
    const f = scoreToNumber[dto.feasibility];
    const im = scoreToNumber[dto.impact];
    const inn = scoreToNumber[dto.innovation];
    const composite = (f + im + inn) / 3;

    setSummary({
      ideaId: idea.id,
      averageFeasibility: f,
      averageImpact: im,
      averageInnovation: inn,
      compositeScore: composite,
      evaluationCount: 1,
    });
    setSubmitted(true);
  };

  return (
    <div>
      <PageHeader
        title="Evaluate Idea"
        breadcrumbs={[
          { label: 'Evaluation Pool', path: '/evaluation' },
          { label: idea.title },
        ]}
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Idea Detail (read-only) */}
        <section className="bg-white rounded-lg border border-gray-200 p-6" data-testid="idea-detail">
          <h2 className="text-xl font-bold text-gray-900 mb-4">{idea.title}</h2>

          <div className="space-y-4">
            <div>
              <h3 className="text-xs font-medium uppercase text-gray-500 mb-1">Description</h3>
              <SafeHtml html={idea.description} className="prose prose-sm max-w-none text-gray-700" />
            </div>

            <div>
              <h3 className="text-xs font-medium uppercase text-gray-500 mb-1">Category</h3>
              <p className="text-sm text-gray-700">{idea.category.name}</p>
            </div>

            <div>
              <h3 className="text-xs font-medium uppercase text-gray-500 mb-1">Expected Impact</h3>
              <p className="text-sm text-gray-700">{idea.expectedImpact}</p>
            </div>
          </div>
        </section>

        {/* Scoring / Summary */}
        <section>
          {submitted && summary ? (
            <div data-testid="evaluation-submitted">
              <div className="mb-4 rounded-md bg-green-50 border border-green-200 p-4">
                <p className="text-sm font-medium text-green-800">
                  Evaluation submitted successfully!
                </p>
              </div>
              <EvaluationSummaryComponent summary={summary} />
              <button
                onClick={() => navigate('/evaluation')}
                data-testid="back-to-pool-after-submit"
                className="mt-4 w-full rounded-md border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
              >
                Back to Evaluation Pool
              </button>
            </div>
          ) : (
            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Score this Idea</h3>
              <ScoringForm ideaId={idea.id} onSubmit={handleSubmit} />
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
