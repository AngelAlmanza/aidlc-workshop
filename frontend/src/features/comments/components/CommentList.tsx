import CommentItem from '@/features/comments/components/CommentItem';
import { useAuth } from '@/hooks/useAuth';
import { Role } from '@/types';
import type { Comment } from '@/types';

interface CommentListProps {
  comments: Comment[];
  onDelete?: (id: string) => void;
}

export default function CommentList({ comments, onDelete }: CommentListProps) {
  const { user } = useAuth();
  const canDelete = user?.role === Role.ADMIN;

  const sorted = [...comments].sort(
    (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime(),
  );

  return (
    <div data-testid="comment-list" className="divide-y divide-gray-200">
      {sorted.length === 0 && (
        <p className="text-gray-500 text-sm py-4">No comments yet.</p>
      )}
      {sorted.map((comment) => (
        <CommentItem
          key={comment.id}
          comment={comment}
          canDelete={canDelete}
          onDelete={onDelete}
        />
      ))}
    </div>
  );
}
