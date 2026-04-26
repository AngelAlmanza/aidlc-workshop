import { useNavigate } from 'react-router-dom';
import clsx from 'clsx';
import { IdeaStatus } from '@/types';
import type { Idea } from '@/types';

interface IdeaCardProps {
  idea: Idea;
}

function stripHtml(html: string): string {
  const doc = new DOMParser().parseFromString(html, 'text/html');
  return doc.body.textContent || '';
}

const statusStyles: Record<IdeaStatus, string> = {
  [IdeaStatus.DRAFT]: 'bg-gray-100 text-gray-700',
  [IdeaStatus.SUBMITTED]: 'bg-green-100 text-green-700',
};

export default function IdeaCard({ idea }: IdeaCardProps) {
  const navigate = useNavigate();
  const plainText = stripHtml(idea.description);
  const truncated = plainText.length > 100 ? plainText.slice(0, 100) + '...' : plainText;
  const formattedDate = new Date(idea.createdAt).toLocaleDateString();

  return (
    <article
      className="bg-white rounded-lg shadow-sm border border-gray-200 p-5 cursor-pointer hover:shadow-md transition-shadow"
      onClick={() => navigate(`/ideas/${idea.id}`)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          navigate(`/ideas/${idea.id}`);
        }
      }}
      data-testid={`idea-card-${idea.id}`}
    >
      <div className="flex items-start justify-between mb-2">
        <h3 className="text-lg font-semibold text-gray-900">{idea.title}</h3>
        <span
          className={clsx('inline-block rounded-full px-2.5 py-0.5 text-xs font-medium', statusStyles[idea.status])}
          data-testid={`idea-status-${idea.id}`}
        >
          {idea.status}
        </span>
      </div>

      <span className="inline-block rounded-full bg-blue-50 px-2 py-0.5 text-xs font-medium text-blue-700 mb-2">
        {idea.category.name}
      </span>

      <p className="text-sm text-gray-600 mb-3">{truncated}</p>
      <p className="text-xs text-gray-400">{formattedDate}</p>

      {idea.status === IdeaStatus.DRAFT && (
        <div className="flex gap-2 mt-3">
          <button
            onClick={(e) => {
              e.stopPropagation();
              navigate(`/ideas/submit?campaignId=${idea.campaignId}&draftId=${idea.id}`);
            }}
            className="rounded-md bg-gray-100 px-3 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-200"
            data-testid={`idea-resume-${idea.id}`}
          >
            Resume Editing
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              navigate(`/ideas/${idea.id}`);
            }}
            className="rounded-md bg-blue-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-blue-700"
            data-testid={`idea-submit-${idea.id}`}
          >
            Submit
          </button>
        </div>
      )}
    </article>
  );
}
