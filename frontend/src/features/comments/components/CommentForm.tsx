import { useState } from 'react';

interface CommentFormProps {
  ideaId: string;
  onSubmit: (content: string) => void;
}

export default function CommentForm({ onSubmit }: CommentFormProps) {
  const [content, setContent] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = content.trim();
    if (!trimmed) return;
    onSubmit(trimmed);
    setContent('');
  };

  return (
    <form onSubmit={handleSubmit} data-testid="comment-form" className="space-y-3">
      <div>
        <label htmlFor="comment-input" className="sr-only">
          Add a comment
        </label>
        <textarea
          id="comment-input"
          rows={3}
          value={content}
          onChange={(e) => setContent(e.target.value)}
          maxLength={2000}
          placeholder="Add a comment..."
          data-testid="comment-input"
          className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
        />
        <p className="text-xs text-gray-400 text-right mt-1" data-testid="comment-char-counter">
          {content.length} / 2000
        </p>
      </div>
      <div className="flex justify-end">
        <button
          type="submit"
          disabled={content.trim().length === 0}
          data-testid="comment-submit"
          className="rounded-md bg-primary-600 px-4 py-2 text-sm font-medium text-white hover:bg-primary-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Post Comment
        </button>
      </div>
    </form>
  );
}
