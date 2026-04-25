import {
  Injectable,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';
import { CampaignPhase, IdeaStatus, ScoreValue } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';

function round2(value: number): number {
  return Math.round(value * 100) / 100;
}

function escapeCsv(value: string): string {
  return value.replace(/"/g, '""');
}

@Injectable()
export class AnalyticsService {
  constructor(private readonly prisma: PrismaService) {}

  async getCampaignAnalytics(campaignId: string) {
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
      throw new BadRequestException('Analytics not available for this campaign phase');
    }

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

    // Build ranked ideas
    const rankedIdeas = ideas
      .map((idea) => {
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
      })
      .sort((a, b) => {
        const diff = b.compositeScore - a.compositeScore;
        if (diff !== 0) return diff;
        const evalDiff = b.evaluationCount - a.evaluationCount;
        if (evalDiff !== 0) return evalDiff;
        return a.createdAt.getTime() - b.createdAt.getTime();
      })
      .map((i, idx) => ({ rank: idx + 1, ...i }));

    // Score distribution
    const allEvaluations = await this.prisma.evaluation.findMany({
      where: { idea: { campaignId, status: IdeaStatus.SUBMITTED } },
      select: { feasibility: true, impact: true, innovation: true },
    });

    const distribution = (dim: ScoreValue[]) => ({
      low: dim.filter((v) => v === ScoreValue.LOW).length,
      medium: dim.filter((v) => v === ScoreValue.MEDIUM).length,
      high: dim.filter((v) => v === ScoreValue.HIGH).length,
    });

    const uniqueEvaluators = await this.prisma.evaluation.findMany({
      where: { idea: { campaignId, status: IdeaStatus.SUBMITTED } },
      select: { evaluatorId: true },
      distinct: ['evaluatorId'],
    });

    const totalEvaluations = allEvaluations.length;
    const avgComposite =
      rankedIdeas.length > 0
        ? round2(
            rankedIdeas.reduce((sum, i) => sum + i.compositeScore, 0) /
              rankedIdeas.length,
          )
        : 0;

    return {
      campaignId,
      campaignName: campaign.name,
      summary: {
        totalIdeas: ideas.length,
        totalEvaluations,
        avgCompositeScore: avgComposite,
        uniqueEvaluators: uniqueEvaluators.length,
      },
      topIdeas: rankedIdeas,
      dimensionDistribution: {
        feasibility: distribution(allEvaluations.map((e) => e.feasibility)),
        impact: distribution(allEvaluations.map((e) => e.impact)),
        innovation: distribution(allEvaluations.map((e) => e.innovation)),
      },
    };
  }

  async generateCsvExport(campaignId: string): Promise<Buffer> {
    const campaign = await this.prisma.campaign.findUnique({
      where: { id: campaignId },
    });
    if (!campaign) {
      throw new NotFoundException('Campaign not found');
    }
    if (campaign.phase !== CampaignPhase.CLOSED) {
      throw new BadRequestException(
        'Export only available for closed campaigns',
      );
    }

    const analytics = await this.getCampaignAnalytics(campaignId);

    const BOM = '\uFEFF';
    const header =
      '"Idea Title","Category","Submitter","Avg Feasibility","Avg Impact","Avg Innovation","Composite Score","Evaluation Count"';
    const rows = analytics.topIdeas.map(
      (i) =>
        `"${escapeCsv(i.title)}","${escapeCsv(i.category)}","${escapeCsv(i.submitterName)}",${i.avgFeasibility},${i.avgImpact},${i.avgInnovation},${i.compositeScore},${i.evaluationCount}`,
    );

    const csv = BOM + header + '\n' + rows.join('\n');
    return Buffer.from(csv, 'utf-8');
  }

  getCampaignSlug(name: string): string {
    return name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
  }
}
