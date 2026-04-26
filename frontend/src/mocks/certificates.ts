import { RecognitionBadge } from '@/types';
import type { CertificateData } from '@/types';

export const mockCertificateData: Record<string, CertificateData> = {
  'recog-1': {
    recipientName: 'Pedro Employee',
    ideaTitle: 'AI-Powered Customer Support Chatbot',
    campaignName: 'Q1 2026 Innovation Sprint',
    badge: RecognitionBadge.GOLD,
    rank: 1,
    compositeScore: 2.78,
    recognizedAt: '2026-03-01T00:00:00Z',
  },
  'recog-2': {
    recipientName: 'Diego Employee',
    ideaTitle: 'Employee Mentorship Platform',
    campaignName: 'Q1 2026 Innovation Sprint',
    badge: RecognitionBadge.SILVER,
    rank: 2,
    compositeScore: 2.33,
    recognizedAt: '2026-03-01T00:00:00Z',
  },
  'recog-3': {
    recipientName: 'Laura Employee',
    ideaTitle: 'Green Office Initiative',
    campaignName: 'Q1 2026 Innovation Sprint',
    badge: RecognitionBadge.BRONZE,
    rank: 3,
    compositeScore: 2.22,
    recognizedAt: '2026-03-01T00:00:00Z',
  },
};
