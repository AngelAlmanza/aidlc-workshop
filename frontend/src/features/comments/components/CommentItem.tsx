import { useState } from 'react';
import clsx from 'clsx';
import { formatDistanceToNow } from 'date-fns';
import { HiTrash } from 'react-icons/hi';
import ConfirmDialog from '@/shared/components/ConfirmDialog';
import { Role } from '@/types';
import type { Comment } from '@/types';

interface CommentItemProps {
  comment: Comment;
  canDelete: boolean;
  onDelete?: (id: string) => void;
}

const roleBadgeStyles: Record<Role, string> = {
  [Role.EMPLOYEE]: 'bg-blue-100 text-blue-700',
  [Role.PANEL_MEMBER]: 'bg-green-100 text-green-700',
  [Role.ADMIN]: 'bg-red-100 text-red-700',
};

export default function CommentItem({ comment, canDelete, onDelete }: CommentItemProps) {
  const [showConfirm, setShowConfirm] = useState(false);

  return (
    <>
      <article data-testid={`comment-item-${comment.id}`} className="py-4">
        <div className="flex items-center gap-2 mb-1">
          <span className="text-sm font-medium text-gray-900">{comment.author.name}</span>
          <span
            className={clsx(
              'inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium',
              roleBadgeStyles[comment.author.role],
            )}
          >
            {comment.author.role === Role.PANEL_MEMBER ? 'Panel Member' : comment.author.role.charAt(0) + comment.author.role.slice(1).toLowerCase()}
          </span>
          <span className="text-xs text-gray-400">
            {formatDistanceToNow(new Date(comment.createdAt), { addSuffix: true })}
          </span>
          {canDelete && onDelete && (
            <button
              onClick={() => setShowConfirm(true)}
              data-testid={`delete-comment-${comment.id}`}
              className="ml-auto p-1 text-gray-400 hover:text-red-600 transition-colors"
              aria-label="Delete comment"
            >
              <HiTrash className="h-4 w-4" />
            </button>
          )}
        </div>
        <p className="text-sm text-gray-700">{comment.content}</p>
      </article>

      <ConfirmDialog
        isOpen={showConfirm}
        title="Delete Comment"
        message="Are you sure you want to delete this comment? This action cannot be undone."
        confirmLabel="Delete"
        variant="danger"
        onConfirm={() => {
          onDelete?.(comment.id);
          setShowConfirm(false);
        }}
        onCancel={() => setShowConfirm(false)}
      />
    </>
  );
}
