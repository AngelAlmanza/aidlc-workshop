import {
  Inject,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { BadgeType, IdeaStatus } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import {
  INotificationsService,
  NOTIFICATIONS_SERVICE,
} from '../notifications/notifications.interface';
import { ConfigService } from '@nestjs/config';

function round2(value: number): number {
  return Math.round(value * 100) / 100;
}

const BADGES: BadgeType[] = [BadgeType.GOLD, BadgeType.SILVER, BadgeType.BRONZE];

@Injectable()
export class RecognitionService {
  private readonly logger = new Logger(RecognitionService.name);

  constructor(
    private readonly prisma: PrismaService,
    @Inject(NOTIFICATIONS_SERVICE)
    private readonly notifications: INotificationsService,
    private readonly config: ConfigService,
  ) {}

  async identifyAndPersistRecognition(campaignId: string) {
    // Idempotency check
    const existing = await this.prisma.recognition.count({
      where: { campaignId },
    });
    if (existing > 0) {
      this.logger.log({
        event: 'RECOGNITION_SKIP',
        campaignId,
        reason: 'Already processed',
      });
      return;
    }

    // Aggregate scores for all submitted ideas
    const ideas = await this.prisma.idea.findMany({
      where: { campaignId, status: IdeaStatus.SUBMITTED },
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

    // Build scored ideas (only those with evaluations)
    const scoredIdeas = ideas
      .filter((idea) => scoreMap.has(idea.id))
      .map((idea) => {
        const s = scoreMap.get(idea.id)!;
        const avgF = round2(s._avg.feasibilityNumeric!);
        const avgI = round2(s._avg.impactNumeric!);
        const avgN = round2(s._avg.innovationNumeric!);
        return {
          ideaId: idea.id,
          submitterId: idea.submitterId,
          evaluationCount: s._count._all,
          compositeScore: round2((avgF + avgI + avgN) / 3),
          createdAt: idea.createdAt,
        };
      });

    if (scoredIdeas.length === 0) {
      this.logger.log({
        event: 'RECOGNITION_SKIP',
        campaignId,
        reason: 'No evaluated ideas',
      });
      return;
    }

    // Sort with tie-breaking
    scoredIdeas.sort((a, b) => {
      const diff = b.compositeScore - a.compositeScore;
      if (diff !== 0) return diff;
      const evalDiff = b.evaluationCount - a.evaluationCount;
      if (evalDiff !== 0) return evalDiff;
      return a.createdAt.getTime() - b.createdAt.getTime();
    });

    const top3 = scoredIdeas.slice(0, 3);

    // Persist in transaction
    await this.prisma.$transaction(
      top3.map((idea, i) =>
        this.prisma.recognition.create({
          data: {
            ideaId: idea.ideaId,
            campaignId,
            userId: idea.submitterId,
            badge: BADGES[i],
            compositeScore: idea.compositeScore,
            evaluationCount: idea.evaluationCount,
          },
        }),
      ),
    );

    this.logger.log({
      event: 'RECOGNITION_CREATED',
      campaignId,
      count: top3.length,
      recognitions: top3.map((i, idx) => ({
        ideaId: i.ideaId,
        badge: BADGES[idx],
        score: i.compositeScore,
      })),
    });

    // Fire-and-forget emails
    this.notifications
      .sendBulkRecognitionEmails(campaignId)
      .catch((err) =>
        this.logger.error({
          event: 'RECOGNITION_EMAIL_ERROR',
          campaignId,
          error: err.message,
        }),
      );
  }

  async getRecognitionWall() {
    const recognitions = await this.prisma.recognition.findMany({
      include: {
        idea: { select: { title: true } },
        campaign: { select: { name: true, closedDate: true } },
        user: { select: { name: true } },
      },
      orderBy: [
        { campaign: { closedDate: 'desc' } },
        { badge: 'asc' },
      ],
    });

    return recognitions.map((r) => ({
      id: r.id,
      ideaId: r.ideaId,
      ideaTitle: r.idea.title,
      campaignId: r.campaignId,
      campaignName: r.campaign.name,
      submitterName: r.user.name,
      badge: r.badge,
      compositeScore: r.compositeScore,
      evaluationCount: r.evaluationCount,
      createdAt: r.createdAt.toISOString(),
    }));
  }

  async getCampaignRecognition(campaignId: string) {
    const campaign = await this.prisma.campaign.findUnique({
      where: { id: campaignId },
    });
    if (!campaign) {
      throw new NotFoundException('Campaign not found');
    }

    const recognitions = await this.prisma.recognition.findMany({
      where: { campaignId },
      include: {
        idea: { select: { title: true } },
        campaign: { select: { name: true } },
        user: { select: { name: true } },
      },
      orderBy: { badge: 'asc' },
    });

    return recognitions.map((r) => ({
      id: r.id,
      ideaId: r.ideaId,
      ideaTitle: r.idea.title,
      campaignId: r.campaignId,
      campaignName: r.campaign.name,
      submitterName: r.user.name,
      badge: r.badge,
      compositeScore: r.compositeScore,
      evaluationCount: r.evaluationCount,
      createdAt: r.createdAt.toISOString(),
    }));
  }

  async getCertificateData(recognitionId: string) {
    const recognition = await this.prisma.recognition.findUnique({
      where: { id: recognitionId },
      include: {
        idea: { select: { title: true } },
        campaign: { select: { name: true, closedDate: true } },
        user: { select: { name: true } },
      },
    });
    if (!recognition) {
      throw new NotFoundException('Recognition not found');
    }

    const badgeRank: Record<string, number> = {
      [BadgeType.GOLD]: 1,
      [BadgeType.SILVER]: 2,
      [BadgeType.BRONZE]: 3,
    };

    return {
      recipientName: recognition.user.name,
      ideaTitle: recognition.idea.title,
      campaignName: recognition.campaign.name,
      badge: recognition.badge,
      rank: badgeRank[recognition.badge],
      compositeScore: recognition.compositeScore,
      awardDate: recognition.campaign.closedDate.toISOString(),
      organizationName:
        this.config.get<string>('ORGANIZATION_NAME') || 'Organization',
    };
  }
}
