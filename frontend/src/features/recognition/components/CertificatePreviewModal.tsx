import { useEffect } from 'react';
import { useToast } from '@/context/ToastContext';
import BadgeIcon from '@/features/recognition/components/BadgeIcon';
import type { CertificateData } from '@/types';

interface CertificatePreviewModalProps {
  isOpen: boolean;
  data: CertificateData;
  onClose: () => void;
}

export default function CertificatePreviewModal({ isOpen, data, onClose }: CertificatePreviewModalProps) {
  const toast = useToast();

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleDownload = () => {
    toast.warning('PDF generation available after integration');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center" data-testid="certificate-modal">
      <div className="fixed inset-0 bg-black/50" onClick={onClose} />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="certificate-title"
        className="relative z-10 bg-white rounded-lg shadow-xl max-w-lg w-full mx-4"
      >
        {/* Certificate preview */}
        <div className="border-8 border-double border-amber-300 m-4 p-8 text-center">
          <div className="flex justify-center mb-4">
            <BadgeIcon badge={data.badge} size="lg" />
          </div>
          <h2 id="certificate-title" className="text-2xl font-serif font-bold text-gray-900 mb-2">
            Certificate of Recognition
          </h2>
          <p className="text-sm text-gray-500 mb-4">This certificate is awarded to</p>
          <p className="text-xl font-bold text-primary-700 mb-2">{data.recipientName}</p>
          <p className="text-sm text-gray-600 mb-1">
            for the idea
          </p>
          <p className="text-lg font-semibold text-gray-800 mb-4">
            &ldquo;{data.ideaTitle}&rdquo;
          </p>
          <div className="text-sm text-gray-600 space-y-1">
            <p>Rank #{data.rank} — Composite Score: {data.compositeScore.toFixed(2)}</p>
            <p>{data.campaignName}</p>
            <p>{new Date(data.recognizedAt).toLocaleDateString()}</p>
          </div>
        </div>

        {/* Actions */}
        <div className="flex justify-end gap-3 px-6 pb-6">
          <button
            onClick={onClose}
            data-testid="certificate-close-btn"
            className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200 transition-colors"
          >
            Close
          </button>
          <button
            onClick={handleDownload}
            data-testid="certificate-download-btn"
            className="px-4 py-2 text-sm font-medium text-white bg-primary-600 rounded-md hover:bg-primary-700 transition-colors"
          >
            Download PDF
          </button>
        </div>
      </div>
    </div>
  );
}
