import { useCallback, useRef, useState } from 'react';

interface AttachmentUploaderProps {
  attachments: File[];
  onChange: (files: File[]) => void;
  maxFiles?: number;
}

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB
const DEFAULT_MAX_FILES = 10;
const ALLOWED_TYPES = [
  'image/png',
  'image/jpeg',
  'image/gif',
  'application/pdf',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
];

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export default function AttachmentUploader({
  attachments,
  onChange,
  maxFiles = DEFAULT_MAX_FILES,
}: AttachmentUploaderProps) {
  const [errors, setErrors] = useState<string[]>([]);
  const [isDragOver, setIsDragOver] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const validateAndAdd = useCallback(
    (incoming: FileList | File[]) => {
      const newErrors: string[] = [];
      const validFiles: File[] = [];
      const files = Array.from(incoming);

      for (const file of files) {
        if (!ALLOWED_TYPES.includes(file.type)) {
          newErrors.push(`"${file.name}" has an unsupported file type.`);
          continue;
        }
        if (file.size > MAX_FILE_SIZE) {
          newErrors.push(`"${file.name}" exceeds the 10MB size limit.`);
          continue;
        }
        validFiles.push(file);
      }

      const total = attachments.length + validFiles.length;
      if (total > maxFiles) {
        newErrors.push(`You can upload a maximum of ${maxFiles} files.`);
        const allowed = maxFiles - attachments.length;
        validFiles.splice(allowed);
      }

      setErrors(newErrors);
      if (validFiles.length > 0) {
        onChange([...attachments, ...validFiles]);
      }
    },
    [attachments, maxFiles, onChange],
  );

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragOver(false);
      if (e.dataTransfer.files.length > 0) {
        validateAndAdd(e.dataTransfer.files);
      }
    },
    [validateAndAdd],
  );

  const handleRemove = (index: number) => {
    const updated = attachments.filter((_, i) => i !== index);
    onChange(updated);
  };

  return (
    <div data-testid="attachment-uploader">
      <div
        className={`border-2 border-dashed rounded-lg p-6 text-center transition-colors ${
          isDragOver ? 'border-blue-400 bg-blue-50' : 'border-gray-300 bg-gray-50'
        }`}
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragOver(true);
        }}
        onDragLeave={() => setIsDragOver(false)}
        onDrop={handleDrop}
        data-testid="attachment-drop-zone"
      >
        <p className="text-sm text-gray-500 mb-2">Drag and drop files here, or</p>
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="rounded-md bg-white border border-gray-300 px-3 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-50"
          data-testid="attachment-choose-files"
        >
          Choose Files
        </button>
        <input
          ref={inputRef}
          type="file"
          multiple
          className="hidden"
          accept={ALLOWED_TYPES.join(',')}
          onChange={(e) => {
            if (e.target.files) {
              validateAndAdd(e.target.files);
              e.target.value = '';
            }
          }}
          data-testid="attachment-file-input"
        />
      </div>

      {errors.length > 0 && (
        <ul className="mt-2 space-y-1" data-testid="attachment-errors">
          {errors.map((err, i) => (
            <li key={i} className="text-sm text-red-600">{err}</li>
          ))}
        </ul>
      )}

      {attachments.length > 0 && (
        <ul className="mt-3 space-y-2" data-testid="attachment-list">
          {attachments.map((file, index) => (
            <li key={index} className="flex items-center justify-between bg-gray-50 rounded-md px-3 py-2 text-sm">
              <span className="text-gray-700 truncate mr-2">
                {file.name} <span className="text-gray-400">({formatFileSize(file.size)})</span>
              </span>
              <button
                type="button"
                onClick={() => handleRemove(index)}
                className="text-red-500 hover:text-red-700 text-xs font-medium"
                data-testid={`attachment-remove-${index}`}
              >
                Remove
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
