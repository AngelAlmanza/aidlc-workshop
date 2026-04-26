import type { Category } from '@/types';

export const mockCategories: Category[] = [
  {
    id: 'cat-1',
    name: 'Process Improvement',
    description: 'Ideas to improve existing business processes',
    active: true,
    createdAt: '2026-01-01T00:00:00Z',
  },
  {
    id: 'cat-2',
    name: 'Technology Innovation',
    description: 'New technology solutions and digital transformation',
    active: true,
    createdAt: '2026-01-01T00:00:00Z',
  },
  {
    id: 'cat-3',
    name: 'Customer Experience',
    description: 'Ideas to enhance customer satisfaction and engagement',
    active: true,
    createdAt: '2026-01-01T00:00:00Z',
  },
  {
    id: 'cat-4',
    name: 'Sustainability',
    description: 'Environmental and sustainability initiatives',
    active: true,
    createdAt: '2026-01-01T00:00:00Z',
  },
  {
    id: 'cat-5',
    name: 'Cost Reduction',
    description: 'Ideas to reduce operational costs',
    active: false,
    createdAt: '2026-01-01T00:00:00Z',
  },
  {
    id: 'cat-6',
    name: 'Employee Wellness',
    description: 'Workplace wellness and culture improvements',
    active: false,
    createdAt: '2026-01-01T00:00:00Z',
  },
];
