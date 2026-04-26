import { CampaignPhase } from '@/types';
import type { Campaign } from '@/types';
import { mockCategories } from './categories';

const activeCategories = mockCategories.filter((c) => c.active);

export const mockCampaigns: Campaign[] = [
  {
    id: 'campaign-1',
    name: 'Q1 2026 Innovation Sprint',
    description:
      'Submit your best ideas for improving our products and services in Q1 2026. Focus on customer-facing innovations.',
    phase: CampaignPhase.CLOSED,
    activeStartDate: '2026-01-15T00:00:00Z',
    evaluationStartDate: '2026-02-15T00:00:00Z',
    closedDate: '2026-03-01T00:00:00Z',
    categories: activeCategories,
    createdAt: '2026-01-10T00:00:00Z',
    updatedAt: '2026-03-01T00:00:00Z',
  },
  {
    id: 'campaign-2',
    name: 'Sustainability Challenge 2026',
    description:
      'Share your ideas for making our organization more sustainable. All green initiatives welcome.',
    phase: CampaignPhase.EVALUATION,
    activeStartDate: '2026-03-01T00:00:00Z',
    evaluationStartDate: '2026-04-01T00:00:00Z',
    closedDate: '2026-05-01T00:00:00Z',
    categories: [mockCategories[3]],
    createdAt: '2026-02-20T00:00:00Z',
    updatedAt: '2026-04-01T00:00:00Z',
  },
  {
    id: 'campaign-3',
    name: 'Digital Transformation Ideas',
    description:
      'How can we leverage technology to transform our business? Submit your digital innovation ideas.',
    phase: CampaignPhase.ACTIVE,
    activeStartDate: '2026-04-15T00:00:00Z',
    evaluationStartDate: '2026-05-15T00:00:00Z',
    closedDate: '2026-06-01T00:00:00Z',
    categories: [mockCategories[1], mockCategories[0]],
    createdAt: '2026-04-10T00:00:00Z',
    updatedAt: '2026-04-15T00:00:00Z',
  },
  {
    id: 'campaign-4',
    name: 'Future Workplace Vision',
    description:
      'Envision the workplace of the future. What changes would make our organization a better place to work?',
    phase: CampaignPhase.DRAFT,
    activeStartDate: '2026-06-01T00:00:00Z',
    evaluationStartDate: '2026-07-01T00:00:00Z',
    closedDate: '2026-08-01T00:00:00Z',
    categories: activeCategories,
    createdAt: '2026-04-20T00:00:00Z',
    updatedAt: '2026-04-20T00:00:00Z',
  },
];
