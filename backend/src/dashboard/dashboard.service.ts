import {
  Injectable,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';
import { CampaignPhase, IdeaStatus, Role } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';

function round2(value: number): number {
  return Math.round(value * 100) / 100;
}

interface IdeaScore {
  ideaId: string;
  title: string;
  category: string;
  submitterName: string;
  evaluationCount: number;
  avgFeasibility: number;
  avgImpact: number;
  avgInnovation: number;
  compositeScore: number;
  createdAt: Date;
}

@Injectable()
export class DashboardService {
  constructor(private readonly prisma: PrismaService) {}

  async getCampaignDashboard(campaignId: string, userRole: Role) {
    const campaign = await this.prisma.campaign.findUnique({
      where: { id: campaignId },
    });
    if (!campaign) {
      throw new NotFoundException('Campaign not found');
    }
    if (
      campaign.phase === CampaignPhase.DRAFT ||
      campaign.phase === CampaignPhase.ACTIVE
    ) {
      throw new BadRequestException(
        'Dashboard not available for this campaign phase',
      );
    }

    const hideScores =
      userRole === Role.EMPLOYEE && campaign.phase !== CampaignPhase.CLOSED;

    const ideaScores = await this.getIdeaScoresForCampaign(campaignId);

    const totalEvaluations = ideaScores.reduce(
      (sum, i) => sum + i.evaluationCount,
      0,
    );

    const ideas = ideaScores.map((i) => ({
      ideaId: i.ideaId,
      title: i.title,
      category: i.category,
      submitterName: i.submitterName,
      evaluationCount: hideScores ? 0 : i.evaluationCount,
      avgFeasibility: hideScores ? null : i.avgFeasibility,
      avgImpact: hideScores ? null : i.avgImpact,
      avgInnovation: hideScores ? null : i.avgInnovation,
      compositeScore: hideScores ? null : i.compositeScore,
    }));

    return {
      campaignId,
      campaignName: campaign.name,
      campaignPhase: campaign.phase,
      totalIdeas: ideaScores.length,
      totalEvaluations: hideScores ? 0 : totalEvaluations,
      ideas,
    };
  }

  async getLeaderboard(
    campaignId: string,
    sortBy: string,
    userRole: Role,
  ) {
    const campaign = await this.prisma.campaign.findUnique({
      where: { id: campaignId },
    });
    if (!campaign) {
      throw new NotFoundException('Campaign not found');
    }

    // Role-based access
    if (userRole === Role.EMPLOYEE && campaign.phase !== CampaignPhase.CLOSED) {
      throw new BadRequestException('Leaderboard not available');
    }
    if (
      campaign.phase === CampaignPhase.DRAFT ||
      campaign.phase === CampaignPhase.ACTIVE
    ) {
      throw new BadRequestException('Leaderboard not available for this campaign phase');
    }

    const ideaScores = await this.getIdeaScoresForCampaign(campaignId);

    // Sort by selected dimension
    const sortKey = this.getSortKey(sortBy);
    ideaScores.sort((a, b) => {
      const diff = (b[sortKey] as number) - (a[sortKey] as number);
      if (diff !== 0) return diff;
      const evalDiff = b.evaluationCount - a.evaluationCount;
      if (evalDiff !== 0) return evalDiff;
      return a.createdAt.getTime() - b.createdAt.getTime();
    });

    return ideaScores.map((i, idx) => ({
      rank: idx + 1,
      ideaId: i.ideaId,
      title: i.title,
      category: i.category,
      submitterName: i.submitterName,
      evaluationCount: i.evaluationCount,
      avgFeasibility: i.avgFeasibility,
      avgImpact: i.avgImpact,
      avgInnovation: i.avgInnovation,
      compositeScore: i.compositeScore,
      isTopThree: idx < 3,
    }));
  }

  async getIdeaScoresForCampaign(campaignId: string): Promise<IdeaScore[]> {
    const ideas = await this.prisma.idea.findMany({
      where: { campaignId, status: IdeaStatus.SUBMITTED },
      include: {
        category: { select: { name: true } },
        submitter: { select: { name: true } },
      },
    });

    const scores = await this.prisma.evaluation.groupBy({
      by: ['ideaId'],
      where: { idea: { campaignId, status: IdeaStatus.SUBMITTED } },
      _avg: {
        feasibilityNumeric: true,
        impactNumeric: true,
        innovationNumeric: true,
      },
      _count: { _all: true },
    });

    const scoreMap = new Map(scores.map((s) => [s.ideaId, s]));

    return ideas.map((idea) => {
      const s = scoreMap.get(idea.id);
      const avgF = s ? round2(s._avg.feasibilityNumeric!) : 0;
      const avgI = s ? round2(s._avg.impactNumeric!) : 0;
      const avgN = s ? round2(s._avg.innovationNumeric!) : 0;
      return {
        ideaId: idea.id,
        title: idea.title,
        category: idea.category.name,
        submitterName: idea.submitter.name,
        evaluationCount: s ? s._count._all : 0,
        avgFeasibility: avgF,
        avgImpact: avgI,
        avgInnovation: avgN,
        compositeScore: s ? round2((avgF + avgI + avgN) / 3) : 0,
        createdAt: idea.createdAt,
      };
    });
  }

  private getSortKey(sortBy: string): keyof IdeaScore {
    switch (sortBy) {
      case 'feasibility': return 'avgFeasibility';
      case 'impact': return 'avgImpact';
      case 'innovation': return 'avgInnovation';
      default: return 'compositeScore';
    }
  }
}
