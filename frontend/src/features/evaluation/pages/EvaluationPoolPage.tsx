import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import clsx from 'clsx';
import PageHeader from '@/shared/components/PageHeader';
import { useAuth } from '@/hooks/useAuth';
import { mockIdeas, mockEvaluations, mockCategories } from '@/mocks';
import { IdeaStatus, CampaignPhase } from '@/types';
import { mockCampaigns } from '@/mocks';

export default function EvaluationPoolPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [categoryFilter, setCategoryFilter] = useState<string>('all');

  const evaluationCampaignIds = mockCampaigns
    .filter((c) => c.phase === CampaignPhase.EVALUATION)
    .map((c) => c.id);

  const poolIdeas = useMemo(() => {
    let ideas = mockIdeas.filter(
      (idea) =>
        idea.status === IdeaStatus.SUBMITTED &&
        evaluationCampaignIds.includes(idea.campaignId),
    );
    if (categoryFilter !== 'all') {
      ideas = ideas.filter((idea) => idea.categoryId === categoryFilter);
    }
    return ideas;
  }, [categoryFilter, evaluationCampaignIds]);

  const evaluatedIdeaIds = useMemo(() => {
    if (!user) return new Set<string>();
    return new Set(
      mockEvaluations
        .filter((e) => e.evaluatorId === user.id)
        .map((e) => e.ideaId),
    );
  }, [user]);

  return (
    <div>
      <PageHeader title="Evaluation Pool" />

      <div className="mb-6">
        <label htmlFor="category-filter" className="sr-only">
          Filter by category
        </label>
        <select
          id="category-filter"
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          data-testid="category-filter"
          className="rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
        >
          <option value="all">All Categories</option>
          {mockCategories
            .filter((c) => c.active)
            .map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name}
              </option>
            ))}
        </select>
      </div>

      <div className="space-y-3" data-testid="evaluation-pool-list">
        {poolIdeas.length === 0 && (
          <p className="text-gray-500 text-center py-8">No ideas available for evaluation.</p>
        )}
        {poolIdeas.map((idea) => {
          const isEvaluated = evaluatedIdeaIds.has(idea.id);
          return (
            <article
              key={idea.id}
              data-testid={`pool-idea-${idea.id}`}
              className="flex items-center justify-between rounded-lg border border-gray-200 bg-white p-4 hover:shadow-sm transition-shadow"
            >
              <div className="min-w-0 flex-1">
                <h3 className="text-sm font-semibold text-gray-900 truncate">{idea.title}</h3>
                <div className="mt-1 flex items-center gap-3 text-xs text-gray-500">
                  <span>{idea.category.name}</span>
                  <span>·</span>
                  <time dateTime={idea.createdAt}>
                    {new Date(idea.createdAt).toLocaleDateString()}
                  </time>
                </div>
              </div>
              <div className="ml-4 flex-shrink-0">
                {isEvaluated ? (
                  <span
                    data-testid={`evaluated-badge-${idea.id}`}
                    className="inline-flex items-center rounded-full bg-green-100 px-3 py-1 text-xs font-medium text-green-700"
                  >
                    Evaluated
                  </span>
                ) : (
                  <button
                    onClick={() => navigate(`/evaluation/${idea.id}`)}
                    data-testid={`evaluate-btn-${idea.id}`}
                    className={clsx(
                      'rounded-md bg-primary-600 px-4 py-1.5 text-xs font-medium text-white',
                      'hover:bg-primary-700 transition-colors',
                    )}
                  >
                    Evaluate
                  </button>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
