import { CampaignPhase } from '@/types';
import type { DashboardData, LeaderboardEntry } from '@/types';

export const mockDashboardData: Record<string, DashboardData> = {
  'campaign-1': {
    campaignId: 'campaign-1',
    campaignName: 'Q1 2026 Innovation Sprint',
    campaignPhase: CampaignPhase.CLOSED,
    totalIdeas: 4,
    totalEvaluations: 10,
    ideas: [
      { ideaId: 'idea-1', title: 'AI-Powered Customer Support Chatbot', category: 'Technology Innovation', submitterName: 'Pedro Employee', averageFeasibility: 2.67, averageImpact: 2.67, averageInnovation: 3.0, compositeScore: 2.78, evaluationCount: 3 },
      { ideaId: 'idea-2', title: 'Green Office Initiative', category: 'Sustainability', submitterName: 'Laura Employee', averageFeasibility: 1.67, averageImpact: 2.67, averageInnovation: 2.33, compositeScore: 2.22, evaluationCount: 3 },
      { ideaId: 'idea-3', title: 'Employee Mentorship Platform', category: 'Process Improvement', submitterName: 'Diego Employee', averageFeasibility: 3.0, averageImpact: 2.5, averageInnovation: 1.5, compositeScore: 2.33, evaluationCount: 2 },
      { ideaId: 'idea-4', title: 'Automated Invoice Processing', category: 'Process Improvement', submitterName: 'Pedro Employee', averageFeasibility: 2.5, averageImpact: 2.0, averageInnovation: 1.5, compositeScore: 2.0, evaluationCount: 2 },
    ],
  },
  'campaign-2': {
    campaignId: 'campaign-2',
    campaignName: 'Sustainability Challenge 2026',
    campaignPhase: CampaignPhase.EVALUATION,
    totalIdeas: 3,
    totalEvaluations: 6,
    ideas: [
      { ideaId: 'idea-7', title: 'Smart Energy Monitoring', category: 'Sustainability', submitterName: 'Pedro Employee', averageFeasibility: 3.0, averageImpact: 2.5, averageInnovation: 2.5, compositeScore: 2.67, evaluationCount: 2 },
      { ideaId: 'idea-5', title: 'Recycling Program Expansion', category: 'Sustainability', submitterName: 'Laura Employee', averageFeasibility: 2.5, averageImpact: 3.0, averageInnovation: 2.0, compositeScore: 2.5, evaluationCount: 2 },
      { ideaId: 'idea-6', title: 'Carbon Offset Marketplace', category: 'Sustainability', submitterName: 'Diego Employee', averageFeasibility: 1.5, averageImpact: 2.5, averageInnovation: 3.0, compositeScore: 2.33, evaluationCount: 2 },
    ],
  },
};

export const mockLeaderboardData: Record<string, LeaderboardEntry[]> = {
  'campaign-1': [
    { rank: 1, ideaId: 'idea-1', title: 'AI-Powered Customer Support Chatbot', category: 'Technology Innovation', submitterName: 'Pedro Employee', compositeScore: 2.78, feasibilityAvg: 2.67, impactAvg: 2.67, innovationAvg: 3.0, evaluationCount: 3 },
    { rank: 2, ideaId: 'idea-3', title: 'Employee Mentorship Platform', category: 'Process Improvement', submitterName: 'Diego Employee', compositeScore: 2.33, feasibilityAvg: 3.0, impactAvg: 2.5, innovationAvg: 1.5, evaluationCount: 2 },
    { rank: 3, ideaId: 'idea-2', title: 'Green Office Initiative', category: 'Sustainability', submitterName: 'Laura Employee', compositeScore: 2.22, feasibilityAvg: 1.67, impactAvg: 2.67, innovationAvg: 2.33, evaluationCount: 3 },
    { rank: 4, ideaId: 'idea-4', title: 'Automated Invoice Processing', category: 'Process Improvement', submitterName: 'Pedro Employee', compositeScore: 2.0, feasibilityAvg: 2.5, impactAvg: 2.0, innovationAvg: 1.5, evaluationCount: 2 },
  ],
  'campaign-2': [
    { rank: 1, ideaId: 'idea-7', title: 'Smart Energy Monitoring', category: 'Sustainability', submitterName: 'Pedro Employee', compositeScore: 2.67, feasibilityAvg: 3.0, impactAvg: 2.5, innovationAvg: 2.5, evaluationCount: 2 },
    { rank: 2, ideaId: 'idea-5', title: 'Recycling Program Expansion', category: 'Sustainability', submitterName: 'Laura Employee', compositeScore: 2.5, feasibilityAvg: 2.5, impactAvg: 3.0, innovationAvg: 2.0, evaluationCount: 2 },
    { rank: 3, ideaId: 'idea-6', title: 'Carbon Offset Marketplace', category: 'Sustainability', submitterName: 'Diego Employee', compositeScore: 2.33, feasibilityAvg: 1.5, impactAvg: 2.5, innovationAvg: 3.0, evaluationCount: 2 },
  ],
};
