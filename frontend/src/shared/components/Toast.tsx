import { HiX } from 'react-icons/hi';
import clsx from 'clsx';

interface ToastProps {
  id: string;
  type: 'success' | 'error' | 'warning';
  message: string;
  onDismiss: (id: string) => void;
}

const TYPE_STYLES = {
  success: 'bg-green-500',
  error: 'bg-red-500',
  warning: 'bg-yellow-500',
} as const;

export default function Toast({ id, type, message, onDismiss }: ToastProps) {
  return (
    <div
      role="alert"
      data-testid={`toast-${id}`}
      className={clsx(
        'flex items-center justify-between gap-3 px-4 py-3 rounded-md shadow-lg text-white min-w-[300px] max-w-md',
        TYPE_STYLES[type],
      )}
    >
      <p className="text-sm font-medium">{message}</p>
      <button
        onClick={() => onDismiss(id)}
        data-testid={`toast-dismiss-${id}`}
        className="flex-shrink-0 p-0.5 rounded hover:bg-white/20 transition-colors"
        aria-label="Dismiss notification"
      >
        <HiX className="h-4 w-4" />
      </button>
    </div>
  );
}
