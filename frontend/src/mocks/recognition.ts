import { RecognitionBadge } from '@/types';
import type { RecognitionEntry } from '@/types';

export const mockRecognitionEntries: RecognitionEntry[] = [
  // Campaign 1 (CLOSED) — top 3
  {
    id: 'recog-1',
    ideaId: 'idea-1',
    ideaTitle: 'AI-Powered Customer Support Chatbot',
    submitterName: 'Pedro Employee',
    submitterId: 'user-emp-1',
    campaignId: 'campaign-1',
    campaignName: 'Q1 2026 Innovation Sprint',
    badge: RecognitionBadge.GOLD,
    compositeScore: 2.78,
    recognizedAt: '2026-03-01T00:00:00Z',
  },
  {
    id: 'recog-2',
    ideaId: 'idea-3',
    ideaTitle: 'Employee Mentorship Platform',
    submitterName: 'Diego Employee',
    submitterId: 'user-emp-3',
    campaignId: 'campaign-1',
    campaignName: 'Q1 2026 Innovation Sprint',
    badge: RecognitionBadge.SILVER,
    compositeScore: 2.33,
    recognizedAt: '2026-03-01T00:00:00Z',
  },
  {
    id: 'recog-3',
    ideaId: 'idea-2',
    ideaTitle: 'Green Office Initiative',
    submitterName: 'Laura Employee',
    submitterId: 'user-emp-2',
    campaignId: 'campaign-1',
    campaignName: 'Q1 2026 Innovation Sprint',
    badge: RecognitionBadge.BRONZE,
    compositeScore: 2.22,
    recognizedAt: '2026-03-01T00:00:00Z',
  },
];
