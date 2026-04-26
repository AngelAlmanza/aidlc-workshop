import type { Idea } from '@/types';
import IdeaCard from '@/features/ideas/components/IdeaCard';

interface DraftListProps {
  ideas: Idea[];
}

export default function DraftList({ ideas }: DraftListProps) {
  return (
    <div className="space-y-4" data-testid="draft-list">
      {ideas.map((idea) => (
        <IdeaCard key={idea.id} idea={idea} />
      ))}
    </div>
  );
}
