import {
  Injectable,
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { CampaignPhase, IdeaStatus, Role, ScoreValue } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateEvaluationDto } from './dto/create-evaluation.dto';

const SCORE_MAP: Record<ScoreValue, number> = {
  [ScoreValue.LOW]: 1,
  [ScoreValue.MEDIUM]: 2,
  [ScoreValue.HIGH]: 3,
};

function round2(value: number): number {
  return Math.round(value * 100) / 100;
}

@Injectable()
export class EvaluationsService {
  private readonly logger = new Logger(EvaluationsService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly eventEmitter: EventEmitter2,
  ) {}

  async create(dto: CreateEvaluationDto, evaluatorId: string) {
    const idea = await this.prisma.idea.findUnique({
      where: { id: dto.ideaId },
      include: { campaign: true },
    });
    if (!idea) {
      throw new NotFoundException('Idea not found');
    }
    if (idea.status !== IdeaStatus.SUBMITTED) {
      throw new BadRequestException('Only submitted ideas can be evaluated');
    }
    if (idea.campaign.phase !== CampaignPhase.EVALUATION) {
      throw new BadRequestException('Campaign is not in evaluation phase');
    }
    if (idea.submitterId === evaluatorId) {
      throw new ForbiddenException('Cannot evaluate your own idea');
    }

    const existing = await this.prisma.evaluation.findUnique({
      where: { ideaId_evaluatorId: { ideaId: dto.ideaId, evaluatorId } },
    });
    if (existing) {
      throw new ConflictException('You have already evaluated this idea');
    }

    const evaluation = await this.prisma.evaluation.create({
      data: {
        ideaId: dto.ideaId,
        evaluatorId,
        feasibility: dto.feasibility,
        impact: dto.impact,
        innovation: dto.innovation,
        feasibilityNumeric: SCORE_MAP[dto.feasibility],
        impactNumeric: SCORE_MAP[dto.impact],
        innovationNumeric: SCORE_MAP[dto.innovation],
        comment: dto.comment?.trim() || null,
      },
    });

    this.eventEmitter.emit('evaluation.created', {
      campaignId: idea.campaignId,
      ideaId: dto.ideaId,
    });

    this.logger.log({
      event: 'EVALUATION_CREATED',
      evaluationId: evaluation.id,
      ideaId: dto.ideaId,
      evaluatorId,
      campaignId: idea.campaignId,
    });

    return evaluation;
  }

  async getAggregatedScores(ideaId: string, userId: string, userRole: Role) {
    const idea = await this.prisma.idea.findUnique({
      where: { id: ideaId },
      include: { campaign: true },
    });
    if (!idea) {
      throw new NotFoundException('Idea not found');
    }

    const hideScores =
      userRole === Role.EMPLOYEE && idea.campaign.phase !== CampaignPhase.CLOSED;

    const agg = await this.prisma.evaluation.aggregate({
      where: { ideaId },
      _avg: {
        feasibilityNumeric: true,
        impactNumeric: true,
        innovationNumeric: true,
      },
      _count: { _all: true },
    });

    const evaluationCount = agg._count._all;

    if (evaluationCount === 0 || hideScores) {
      const myEval = await this.prisma.evaluation.findUnique({
        where: { ideaId_evaluatorId: { ideaId, evaluatorId: userId } },
      });
      return {
        ideaId,
        ideaTitle: idea.title,
        evaluationCount: hideScores ? 0 : evaluationCount,
        avgFeasibility: null,
        avgImpact: null,
        avgInnovation: null,
        compositeScore: null,
        myEvaluation: myEval
          ? { feasibility: myEval.feasibility, impact: myEval.impact, innovation: myEval.innovation }
          : undefined,
      };
    }

    const avgF = round2(agg._avg.feasibilityNumeric!);
    const avgI = round2(agg._avg.impactNumeric!);
    const avgN = round2(agg._avg.innovationNumeric!);

    const myEval = await this.prisma.evaluation.findUnique({
      where: { ideaId_evaluatorId: { ideaId, evaluatorId: userId } },
    });

    return {
      ideaId,
      ideaTitle: idea.title,
      evaluationCount,
      avgFeasibility: avgF,
      avgImpact: avgI,
      avgInnovation: avgN,
      compositeScore: round2((avgF + avgI + avgN) / 3),
      myEvaluation: myEval
        ? { feasibility: myEval.feasibility, impact: myEval.impact, innovation: myEval.innovation }
        : undefined,
    };
  }

  async getEvaluatorBreakdown(ideaId: string) {
    const idea = await this.prisma.idea.findUnique({ where: { id: ideaId } });
    if (!idea) {
      throw new NotFoundException('Idea not found');
    }

    const evaluations = await this.prisma.evaluation.findMany({
      where: { ideaId },
      include: { evaluator: { select: { id: true, name: true, role: true } } },
      orderBy: { createdAt: 'asc' },
    });

    return evaluations.map((e) => ({
      evaluatorId: e.evaluator.id,
      evaluatorName: e.evaluator.name,
      evaluatorRole: e.evaluator.role,
      feasibility: e.feasibility,
      impact: e.impact,
      innovation: e.innovation,
      feasibilityNumeric: e.feasibilityNumeric,
      impactNumeric: e.impactNumeric,
      innovationNumeric: e.innovationNumeric,
      comment: e.comment,
      createdAt: e.createdAt.toISOString(),
    }));
  }
}
