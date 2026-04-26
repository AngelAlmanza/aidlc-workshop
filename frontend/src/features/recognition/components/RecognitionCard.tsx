import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import BadgeIcon from '@/features/recognition/components/BadgeIcon';
import CertificatePreviewModal from '@/features/recognition/components/CertificatePreviewModal';
import { mockCertificateData } from '@/mocks';
import type { RecognitionEntry } from '@/types';

interface RecognitionCardProps {
  entry: RecognitionEntry;
  isOwnIdea: boolean;
}

export default function RecognitionCard({ entry, isOwnIdea }: RecognitionCardProps) {
  const navigate = useNavigate();
  const [showCertificate, setShowCertificate] = useState(false);

  const certData = mockCertificateData[entry.id];

  return (
    <>
      <article
        data-testid={`recognition-card-${entry.id}`}
        className="flex items-center gap-4 rounded-lg border border-gray-200 bg-white p-4 hover:shadow-sm transition-shadow cursor-pointer"
        onClick={() => navigate(`/ideas/${entry.ideaId}`)}
      >
        <BadgeIcon badge={entry.badge} size="md" />
        <div className="flex-1 min-w-0">
          <h3 className="text-sm font-semibold text-gray-900 truncate">{entry.ideaTitle}</h3>
          <p className="text-xs text-gray-500">{entry.submitterName}</p>
        </div>
        <div className="text-right flex-shrink-0">
          <p className="text-lg font-bold text-primary-700">{entry.compositeScore.toFixed(2)}</p>
          {isOwnIdea && certData && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                setShowCertificate(true);
              }}
              data-testid={`download-cert-${entry.id}`}
              className="mt-1 text-xs text-primary-600 hover:underline"
            >
              Download Certificate
            </button>
          )}
        </div>
      </article>

      {certData && (
        <CertificatePreviewModal
          isOpen={showCertificate}
          data={certData}
          onClose={() => setShowCertificate(false)}
        />
      )}
    </>
  );
}
