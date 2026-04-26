import { ScoreCategory } from '@/types';
import type { AnalyticsData, EvaluatorBreakdown } from '@/types';

export const mockAnalyticsData: Record<string, AnalyticsData> = {
  'campaign-1': {
    campaignId: 'campaign-1',
    campaignName: 'Q1 2026 Innovation Sprint',
    topIdeas: [
      { ideaId: 'idea-1', title: 'AI-Powered Customer Support Chatbot', category: 'Technology Innovation', submitterName: 'Pedro Employee', compositeScore: 2.78, feasibilityAvg: 2.67, impactAvg: 2.67, innovationAvg: 3.0, evaluationCount: 3 },
      { ideaId: 'idea-3', title: 'Employee Mentorship Platform', category: 'Process Improvement', submitterName: 'Diego Employee', compositeScore: 2.33, feasibilityAvg: 3.0, impactAvg: 2.5, innovationAvg: 1.5, evaluationCount: 2 },
      { ideaId: 'idea-2', title: 'Green Office Initiative', category: 'Sustainability', submitterName: 'Laura Employee', compositeScore: 2.22, feasibilityAvg: 1.67, impactAvg: 2.67, innovationAvg: 2.33, evaluationCount: 3 },
      { ideaId: 'idea-4', title: 'Automated Invoice Processing', category: 'Process Improvement', submitterName: 'Pedro Employee', compositeScore: 2.0, feasibilityAvg: 2.5, impactAvg: 2.0, innovationAvg: 1.5, evaluationCount: 2 },
    ],
    dimensionComparison: [
      { ideaId: 'idea-1', title: 'AI Chatbot', feasibility: 2.67, impact: 2.67, innovation: 3.0 },
      { ideaId: 'idea-2', title: 'Green Office', feasibility: 1.67, impact: 2.67, innovation: 2.33 },
      { ideaId: 'idea-3', title: 'Mentorship', feasibility: 3.0, impact: 2.5, innovation: 1.5 },
      { ideaId: 'idea-4', title: 'Invoice Auto', feasibility: 2.5, impact: 2.0, innovation: 1.5 },
    ],
    evaluatorBreakdown: [
      { evaluatorId: 'user-panel-1', evaluatorName: 'Ana Panel', feasibility: ScoreCategory.HIGH, impact: ScoreCategory.HIGH, innovation: ScoreCategory.HIGH, comment: 'Excellent idea with clear ROI.', createdAt: '2026-02-16T10:00:00Z' },
      { evaluatorId: 'user-panel-2', evaluatorName: 'Luis Panel', feasibility: ScoreCategory.MEDIUM, impact: ScoreCategory.HIGH, innovation: ScoreCategory.HIGH, createdAt: '2026-02-17T11:00:00Z' },
      { evaluatorId: 'user-panel-3', evaluatorName: 'Sofia Panel', feasibility: ScoreCategory.HIGH, impact: ScoreCategory.MEDIUM, innovation: ScoreCategory.HIGH, createdAt: '2026-02-18T09:00:00Z' },
    ] as EvaluatorBreakdown[],
  },
  'campaign-2': {
    campaignId: 'campaign-2',
    campaignName: 'Sustainability Challenge 2026',
    topIdeas: [
      { ideaId: 'idea-7', title: 'Smart Energy Monitoring', category: 'Sustainability', submitterName: 'Pedro Employee', compositeScore: 2.67, feasibilityAvg: 3.0, impactAvg: 2.5, innovationAvg: 2.5, evaluationCount: 2 },
      { ideaId: 'idea-5', title: 'Recycling Program Expansion', category: 'Sustainability', submitterName: 'Laura Employee', compositeScore: 2.5, feasibilityAvg: 2.5, impactAvg: 3.0, innovationAvg: 2.0, evaluationCount: 2 },
      { ideaId: 'idea-6', title: 'Carbon Offset Marketplace', category: 'Sustainability', submitterName: 'Diego Employee', compositeScore: 2.33, feasibilityAvg: 1.5, impactAvg: 2.5, innovationAvg: 3.0, evaluationCount: 2 },
    ],
    dimensionComparison: [
      { ideaId: 'idea-7', title: 'Energy Monitor', feasibility: 3.0, impact: 2.5, innovation: 2.5 },
      { ideaId: 'idea-5', title: 'Recycling', feasibility: 2.5, impact: 3.0, innovation: 2.0 },
      { ideaId: 'idea-6', title: 'Carbon Offset', feasibility: 1.5, impact: 2.5, innovation: 3.0 },
    ],
    evaluatorBreakdown: [],
  },
};
