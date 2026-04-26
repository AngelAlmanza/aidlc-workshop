import { useParams } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { mockIdeas, mockComments, mockCampaigns } from '@/mocks';
import { Role, CampaignPhase } from '@/types';
import SafeHtml from '@/shared/components/SafeHtml';
import AttachmentViewer from '@/features/ideas/components/AttachmentViewer';
import EvaluationSummary from '@/features/evaluation/components/EvaluationSummary';
import CommentList from '@/features/comments/components/CommentList';
import CommentForm from '@/features/comments/components/CommentForm';

function canViewScores(role: Role | undefined, campaignPhase: CampaignPhase): boolean {
  if (!role) return false;
  if (role === Role.ADMIN) return true;
  if (role === Role.PANEL_MEMBER && (campaignPhase === CampaignPhase.EVALUATION || campaignPhase === CampaignPhase.CLOSED)) return true;
  if (role === Role.EMPLOYEE && campaignPhase === CampaignPhase.CLOSED) return true;
  return false;
}

export default function IdeaDetailPage() {
  const { ideaId } = useParams<{ ideaId: string }>();
  const { user } = useAuth();

  const idea = mockIdeas.find((i) => i.id === ideaId);

  if (!idea) {
    return (
      <div className="text-center py-12" data-testid="idea-not-found">
        <p className="text-gray-500 text-lg">Idea not found</p>
      </div>
    );
  }

  const comments = mockComments.filter((c) => c.ideaId === idea.id);
  const campaign = mockCampaigns.find((c) => c.id === idea.campaignId);
  const showScores = campaign && canViewScores(user?.role, campaign.phase);

  // Build a mock evaluation summary from mock data
  const mockSummary = showScores
    ? {
        ideaId: idea.id,
        averageFeasibility: 2.3,
        averageImpact: 2.5,
        averageInnovation: 2.1,
        compositeScore: 6.9,
        evaluationCount: 3,
      }
    : null;

  return (
    <article className="space-y-6" data-testid="idea-detail-page">
      <header>
        <h1 className="text-2xl font-bold text-gray-900">{idea.title}</h1>
        <div className="flex items-center gap-3 mt-2">
          <span className="inline-block rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-medium text-blue-700">
            {idea.category.name}
          </span>
          <span className="text-sm text-gray-500">
            by {idea.submitter.name} · {new Date(idea.createdAt).toLocaleDateString()}
          </span>
        </div>
      </header>

      <section>
        <h2 className="text-lg font-semibold text-gray-900 mb-2">Description</h2>
        <SafeHtml html={idea.description} className="prose prose-sm max-w-none" />
      </section>

      <section>
        <h2 className="text-lg font-semibold text-gray-900 mb-1">Expected Impact</h2>
        <p className="text-sm text-gray-700">{idea.expectedImpact}</p>
      </section>

      {idea.implementationApproach && (
        <section>
          <h2 className="text-lg font-semibold text-gray-900 mb-1">Implementation Approach</h2>
          <p className="text-sm text-gray-700">{idea.implementationApproach}</p>
        </section>
      )}

      {idea.attachments.length > 0 && (
        <section>
          <AttachmentViewer attachments={idea.attachments} />
        </section>
      )}

      {mockSummary && (
        <section>
          <EvaluationSummary summary={mockSummary} />
        </section>
      )}

      <section>
        <h2 className="text-lg font-semibold text-gray-900 mb-3">Comments</h2>
        <CommentList comments={comments} />
        <div className="mt-4">
          <CommentForm ideaId={idea.id} onSubmit={() => {}} />
        </div>
      </section>
    </article>
  );
}
