import { ScoreCategory } from '@/types';
import type { Evaluation } from '@/types';

export const mockEvaluations: Evaluation[] = [
  // Campaign 1 evaluations (CLOSED)
  { id: 'eval-1', ideaId: 'idea-1', evaluatorId: 'user-panel-1', feasibility: ScoreCategory.HIGH, impact: ScoreCategory.HIGH, innovation: ScoreCategory.HIGH, comment: 'Excellent idea with clear ROI.', createdAt: '2026-02-16T10:00:00Z' },
  { id: 'eval-2', ideaId: 'idea-1', evaluatorId: 'user-panel-2', feasibility: ScoreCategory.MEDIUM, impact: ScoreCategory.HIGH, innovation: ScoreCategory.HIGH, createdAt: '2026-02-17T11:00:00Z' },
  { id: 'eval-3', ideaId: 'idea-1', evaluatorId: 'user-panel-3', feasibility: ScoreCategory.HIGH, impact: ScoreCategory.MEDIUM, innovation: ScoreCategory.HIGH, createdAt: '2026-02-18T09:00:00Z' },
  { id: 'eval-4', ideaId: 'idea-2', evaluatorId: 'user-panel-1', feasibility: ScoreCategory.MEDIUM, impact: ScoreCategory.HIGH, innovation: ScoreCategory.MEDIUM, createdAt: '2026-02-16T14:00:00Z' },
  { id: 'eval-5', ideaId: 'idea-2', evaluatorId: 'user-panel-2', feasibility: ScoreCategory.LOW, impact: ScoreCategory.HIGH, innovation: ScoreCategory.MEDIUM, createdAt: '2026-02-17T15:00:00Z' },
  { id: 'eval-6', ideaId: 'idea-2', evaluatorId: 'user-panel-3', feasibility: ScoreCategory.MEDIUM, impact: ScoreCategory.MEDIUM, innovation: ScoreCategory.HIGH, createdAt: '2026-02-18T10:00:00Z' },
  { id: 'eval-7', ideaId: 'idea-3', evaluatorId: 'user-panel-1', feasibility: ScoreCategory.HIGH, impact: ScoreCategory.MEDIUM, innovation: ScoreCategory.MEDIUM, createdAt: '2026-02-19T10:00:00Z' },
  { id: 'eval-8', ideaId: 'idea-3', evaluatorId: 'user-panel-2', feasibility: ScoreCategory.HIGH, impact: ScoreCategory.HIGH, innovation: ScoreCategory.LOW, createdAt: '2026-02-19T14:00:00Z' },
  { id: 'eval-9', ideaId: 'idea-4', evaluatorId: 'user-panel-1', feasibility: ScoreCategory.HIGH, impact: ScoreCategory.MEDIUM, innovation: ScoreCategory.LOW, createdAt: '2026-02-20T10:00:00Z' },
  { id: 'eval-10', ideaId: 'idea-4', evaluatorId: 'user-panel-3', feasibility: ScoreCategory.MEDIUM, impact: ScoreCategory.MEDIUM, innovation: ScoreCategory.MEDIUM, createdAt: '2026-02-20T14:00:00Z' },
  // Campaign 2 evaluations (EVALUATION phase)
  { id: 'eval-11', ideaId: 'idea-5', evaluatorId: 'user-panel-1', feasibility: ScoreCategory.HIGH, impact: ScoreCategory.HIGH, innovation: ScoreCategory.MEDIUM, createdAt: '2026-04-02T10:00:00Z' },
  { id: 'eval-12', ideaId: 'idea-5', evaluatorId: 'user-panel-2', feasibility: ScoreCategory.MEDIUM, impact: ScoreCategory.HIGH, innovation: ScoreCategory.MEDIUM, createdAt: '2026-04-03T11:00:00Z' },
  { id: 'eval-13', ideaId: 'idea-6', evaluatorId: 'user-panel-1', feasibility: ScoreCategory.LOW, impact: ScoreCategory.HIGH, innovation: ScoreCategory.HIGH, createdAt: '2026-04-02T14:00:00Z' },
  { id: 'eval-14', ideaId: 'idea-6', evaluatorId: 'user-panel-3', feasibility: ScoreCategory.MEDIUM, impact: ScoreCategory.MEDIUM, innovation: ScoreCategory.HIGH, createdAt: '2026-04-04T09:00:00Z' },
  { id: 'eval-15', ideaId: 'idea-7', evaluatorId: 'user-panel-2', feasibility: ScoreCategory.HIGH, impact: ScoreCategory.MEDIUM, innovation: ScoreCategory.HIGH, createdAt: '2026-04-03T15:00:00Z' },
  { id: 'eval-16', ideaId: 'idea-7', evaluatorId: 'user-panel-3', feasibility: ScoreCategory.HIGH, impact: ScoreCategory.HIGH, innovation: ScoreCategory.MEDIUM, createdAt: '2026-04-04T14:00:00Z' },
  // Campaign 3 - no evaluations yet (ACTIVE phase)
];
