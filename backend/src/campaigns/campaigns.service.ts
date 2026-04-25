import {
  Injectable,
  BadRequestException,
  NotFoundException,
  Logger,
} from '@nestjs/common';
import { Cron } from '@nestjs/schedule';
import { ConfigService } from '@nestjs/config';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { PrismaService } from '../prisma/prisma.service';
import { CreateCampaignDto } from './dto/create-campaign.dto';
import { CampaignFilterDto } from './dto/campaign-filter.dto';
import { CampaignPhase, Prisma } from '@prisma/client';

@Injectable()
export class CampaignsService {
  private readonly logger = new Logger(CampaignsService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly config: ConfigService,
    private readonly eventEmitter: EventEmitter2,
  ) {}

  async create(dto: CreateCampaignDto, adminId: string) {
    this.validateCampaignDates(
      dto.activeStartDate,
      dto.evaluationStartDate,
      dto.closedDate,
    );

    if (dto.categoryIds?.length) {
      await this.validateCategoriesForAssociation(dto.categoryIds);
    }

    const campaign = await this.prisma.campaign.create({
      data: {
        name: dto.name,
        description: dto.description,
        activeStartDate: new Date(dto.activeStartDate),
        evaluationStartDate: new Date(dto.evaluationStartDate),
        closedDate: new Date(dto.closedDate),
        maxIdeasPerEmployee: dto.maxIdeasPerEmployee ?? 1,
        createdById: adminId,
        phaseHistory: {
          create: {
            fromPhase: CampaignPhase.DRAFT,
            toPhase: CampaignPhase.DRAFT,
          },
        },
      },
      include: {
        createdBy: { select: { id: true, name: true } },
        categories: { select: { id: true, name: true } },
      },
    });

    if (dto.categoryIds?.length) {
      await this.prisma.category.updateMany({
        where: { id: { in: dto.categoryIds } },
        data: { campaignId: campaign.id },
      });
    }

    this.logger.log({
      event: 'CAMPAIGN_CREATED',
      campaignId: campaign.id,
      name: campaign.name,
      adminId,
    });

    return dto.categoryIds?.length
      ? this.findById(campaign.id)
      : campaign;
  }

  async findAll(filter: CampaignFilterDto) {
    const where: Prisma.CampaignWhereInput = {};

    if (filter.status) {
      where.phase = filter.status;
    }
    if (filter.search) {
      where.name = { contains: filter.search, mode: 'insensitive' };
    }

    const page = filter.page ?? 1;
    const limit = filter.limit ?? 10;

    const [data, total] = await Promise.all([
      this.prisma.campaign.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          createdBy: { select: { id: true, name: true } },
          categories: {
            where: { active: true, deletedAt: null },
            select: { id: true, name: true },
          },
        },
      }),
      this.prisma.campaign.count({ where }),
    ]);

    return {
      data,
      meta: { total, page, limit, totalPages: Math.ceil(total / limit) },
    };
  }

  async findById(id: string) {
    const campaign = await this.prisma.campaign.findUnique({
      where: { id },
      include: {
        createdBy: { select: { id: true, name: true } },
        categories: {
          where: { active: true, deletedAt: null },
          select: { id: true, name: true },
        },
        phaseHistory: { orderBy: { transitionedAt: 'asc' } },
      },
    });

    if (!campaign) {
      throw new NotFoundException('Campaign not found');
    }

    return campaign;
  }

  async validateCampaignActive(campaignId: string) {
    const campaign = await this.prisma.campaign.findUnique({
      where: { id: campaignId },
    });

    if (!campaign) {
      throw new NotFoundException('Campaign not found');
    }

    if (campaign.phase !== CampaignPhase.ACTIVE) {
      throw new BadRequestException('Campaign is not accepting submissions');
    }

    return campaign;
  }

  async getAvailableCategories(campaignId: string) {
    return this.prisma.category.findMany({
      where: {
        active: true,
        deletedAt: null,
        OR: [{ campaignId: null }, { campaignId }],
      },
      orderBy: { name: 'asc' },
    });
  }

  @Cron(process.env.CAMPAIGN_TRANSITION_CRON || '*/5 * * * *')
  async checkAndTransitionCampaigns() {
    const now = new Date();

    const campaigns = await this.prisma.campaign.findMany({
      where: {
        OR: [
          { phase: CampaignPhase.DRAFT, activeStartDate: { lte: now } },
          { phase: CampaignPhase.ACTIVE, evaluationStartDate: { lte: now } },
          { phase: CampaignPhase.EVALUATION, closedDate: { lte: now } },
        ],
      },
    });

    if (campaigns.length === 0) {
      this.logger.log({ event: 'CAMPAIGN_CRON_RUN', transitionsCount: 0 });
      return;
    }

    const phaseMap: Record<string, CampaignPhase> = {
      [CampaignPhase.DRAFT]: CampaignPhase.ACTIVE,
      [CampaignPhase.ACTIVE]: CampaignPhase.EVALUATION,
      [CampaignPhase.EVALUATION]: CampaignPhase.CLOSED,
    };

    try {
      await this.prisma.$transaction(async (tx) => {
        for (const campaign of campaigns) {
          const newPhase = phaseMap[campaign.phase];
          await tx.campaign.update({
            where: { id: campaign.id },
            data: { phase: newPhase },
          });
          await tx.campaignPhaseHistory.create({
            data: {
              campaignId: campaign.id,
              fromPhase: campaign.phase,
              toPhase: newPhase,
              transitionedAt: now,
            },
          });
        }
      });

      // Emit events for closed campaigns (after transaction commits)
      for (const campaign of campaigns) {
        const newPhase = phaseMap[campaign.phase];
        if (newPhase === CampaignPhase.CLOSED) {
          this.eventEmitter.emit('campaign.closed', {
            campaignId: campaign.id,
          });
        }
      }

      this.logger.log({
        event: 'CAMPAIGN_CRON_RUN',
        transitionsCount: campaigns.length,
        campaignIds: campaigns.map((c) => c.id),
        transitions: campaigns.map((c) => ({
          id: c.id,
          from: c.phase,
          to: phaseMap[c.phase],
        })),
      });
    } catch (error) {
      this.logger.error({
        event: 'CAMPAIGN_CRON_ERROR',
        error: error.message,
        campaignIds: campaigns.map((c) => c.id),
      });
    }
  }

  private validateCampaignDates(
    activeStartDate: string,
    evaluationStartDate: string,
    closedDate: string,
  ) {
    const now = new Date();
    const active = new Date(activeStartDate);
    const evaluation = new Date(evaluationStartDate);
    const closed = new Date(closedDate);

    if (active <= now || evaluation <= now || closed <= now) {
      throw new BadRequestException(
        'All campaign dates must be in the future',
      );
    }

    if (!(active < evaluation && evaluation < closed)) {
      throw new BadRequestException(
        'Dates must be in order: activeStartDate < evaluationStartDate < closedDate',
      );
    }
  }

  private async validateCategoriesForAssociation(categoryIds: string[]) {
    const categories = await this.prisma.category.findMany({
      where: { id: { in: categoryIds }, active: true, deletedAt: null },
    });

    if (categories.length !== categoryIds.length) {
      throw new BadRequestException(
        'One or more categories not found or inactive',
      );
    }

    const alreadyAssigned = categories.filter((c) => c.campaignId !== null);
    if (alreadyAssigned.length > 0) {
      throw new BadRequestException(
        `Categories already assigned to another campaign: ${alreadyAssigned.map((c) => c.name).join(', ')}`,
      );
    }
  }
}
