import { Link } from 'react-router-dom';
import PageHeader from '@/shared/components/PageHeader';
import { useAuth } from '@/hooks/useAuth';
import { mockIdeas } from '@/mocks';
import IdeaCard from '@/features/ideas/components/IdeaCard';

export default function MyIdeasPage() {
  const { user } = useAuth();
  const myIdeas = mockIdeas.filter((idea) => idea.submitterId === user?.id);

  return (
    <section data-testid="my-ideas-page">
      <PageHeader title="My Ideas" />

      {myIdeas.length === 0 ? (
        <div className="text-center py-12" data-testid="no-ideas-message">
          <p className="text-gray-500 mb-4">You haven&apos;t submitted any ideas yet.</p>
          <Link
            to="/ideas/submit?campaignId=campaign-3"
            className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
            data-testid="submit-first-idea-link"
          >
            Submit Your First Idea
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex justify-end">
            <Link
              to="/ideas/submit?campaignId=campaign-3"
              className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
              data-testid="submit-new-idea-link"
            >
              Submit New Idea
            </Link>
          </div>
          <div className="space-y-4" data-testid="ideas-list">
            {myIdeas.map((idea) => (
              <IdeaCard key={idea.id} idea={idea} />
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
