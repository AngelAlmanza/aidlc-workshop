import { HiDocument, HiPhotograph } from 'react-icons/hi';
import { useToast } from '@/context/ToastContext';
import type { FileMetadata } from '@/types';

interface AttachmentViewerProps {
  attachments: FileMetadata[];
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function isImage(mimetype: string): boolean {
  return mimetype.startsWith('image/');
}

export default function AttachmentViewer({ attachments }: AttachmentViewerProps) {
  const toast = useToast();

  if (attachments.length === 0) return null;

  return (
    <div data-testid="attachment-viewer">
      <h3 className="text-sm font-semibold text-gray-900 mb-2">Attachments</h3>
      <ul className="space-y-2">
        {attachments.map((file) => (
          <li key={file.id}>
            <button
              type="button"
              onClick={() => toast.success('Download available after API integration')}
              className="flex items-center gap-2 w-full rounded-md bg-gray-50 px-3 py-2 text-sm text-gray-700 hover:bg-gray-100 transition-colors text-left"
              data-testid={`attachment-file-${file.id}`}
            >
              {isImage(file.mimetype) ? (
                <HiPhotograph className="h-5 w-5 text-blue-500 flex-shrink-0" />
              ) : (
                <HiDocument className="h-5 w-5 text-gray-500 flex-shrink-0" />
              )}
              <span className="truncate">{file.filename}</span>
              <span className="text-gray-400 ml-auto flex-shrink-0">{formatFileSize(file.size)}</span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
