import {
  Injectable,
  BadRequestException,
  NotFoundException,
  ForbiddenException,
  Logger,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CampaignsService } from '../campaigns/campaigns.service';
import { CreateIdeaDto } from './dto/create-idea.dto';
import { DraftIdeaDto } from './dto/draft-idea.dto';
import { UpdateDraftDto } from './dto/update-draft.dto';
import { IdeaFilterDto } from './dto/idea-filter.dto';
import { IdeaStatus, Prisma } from '@prisma/client';

const ideaInclude = {
  submitter: { select: { id: true, name: true } },
  campaign: { select: { id: true, name: true, phase: true } },
  category: { select: { id: true, name: true } },
  files: {
    select: {
      id: true,
      filename: true,
      mimeType: true,
      sizeBytes: true,
      createdAt: true,
    },
  },
};

@Injectable()
export class IdeasService {
  private readonly logger = new Logger(IdeasService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly campaignsService: CampaignsService,
  ) {}

  async create(dto: CreateIdeaDto, userId: string) {
    const campaign = await this.campaignsService.validateCampaignActive(dto.campaignId);
    await this.validateCategoryForCampaign(dto.categoryId, dto.campaignId);
    await this.validateIdeaLimit(dto.campaignId, userId, campaign.maxIdeasPerEmployee);

    const idea = await this.prisma.idea.create({
      data: {
        title: dto.title,
        description: dto.description,
        expectedImpact: dto.expectedImpact,
        implementationApproach: dto.implementationApproach,
        status: IdeaStatus.SUBMITTED,
        submitterId: userId,
        campaignId: dto.campaignId,
        categoryId: dto.categoryId,
      },
      include: ideaInclude,
    });

    this.logger.log({
      event: 'IDEA_SUBMITTED',
      ideaId: idea.id,
      campaignId: dto.campaignId,
      submitterId: userId,
    });

    return idea;
  }

  async saveDraft(dto: DraftIdeaDto, userId: string) {
    const campaign = await this.campaignsService.validateCampaignActive(dto.campaignId);

    if (dto.categoryId) {
      await this.validateCategoryForCampaign(dto.categoryId, dto.campaignId);
    }

    await this.validateIdeaLimit(dto.campaignId, userId, campaign.maxIdeasPerEmployee);

    const idea = await this.prisma.idea.create({
      data: {
        title: dto.title ?? '',
        description: dto.description ?? '',
        expectedImpact: dto.expectedImpact ?? '',
        implementationApproach: dto.implementationApproach,
        status: IdeaStatus.DRAFT,
        submitterId: userId,
        campaignId: dto.campaignId,
        categoryId: dto.categoryId ?? '',
      },
      include: ideaInclude,
    });

    this.logger.log({
      event: 'IDEA_DRAFT_SAVED',
      ideaId: idea.id,
      campaignId: dto.campaignId,
      submitterId: userId,
    });

    return idea;
  }

  async updateDraft(id: string, dto: UpdateDraftDto, userId: string) {
    const idea = await this.validateDraftOwnership(id, userId);

    if (dto.campaignId && dto.campaignId !== idea.campaignId) {
      const newCampaign = await this.campaignsService.validateCampaignActive(dto.campaignId);
      await this.validateIdeaLimit(
        dto.campaignId,
        userId,
        newCampaign.maxIdeasPerEmployee,
        id,
      );
    }

    const targetCampaignId = dto.campaignId ?? idea.campaignId;

    if (dto.categoryId) {
      await this.validateCategoryForCampaign(dto.categoryId, targetCampaignId);
    }

    const updateData: Prisma.IdeaUpdateInput = {};
    if (dto.title !== undefined) updateData.title = dto.title;
    if (dto.description !== undefined) updateData.description = dto.description;
    if (dto.expectedImpact !== undefined) updateData.expectedImpact = dto.expectedImpact;
    if (dto.implementationApproach !== undefined) updateData.implementationApproach = dto.implementationApproach;
    if (dto.campaignId !== undefined) updateData.campaign = { connect: { id: dto.campaignId } };
    if (dto.categoryId !== undefined) updateData.category = { connect: { id: dto.categoryId } };

    const updated = await this.prisma.idea.update({
      where: { id },
      data: updateData,
      include: ideaInclude,
    });

    this.logger.log({
      event: 'IDEA_DRAFT_UPDATED',
      ideaId: id,
      submitterId: userId,
      changedFields: Object.keys(dto).filter((k) => dto[k] !== undefined),
    });

    return updated;
  }

  async submitDraft(id: string, userId: string) {
    const idea = await this.validateDraftOwnership(id, userId);

    if (!idea.title || !idea.description || !idea.expectedImpact || !idea.categoryId) {
      const missing: string[] = [];
      if (!idea.title) missing.push('title');
      if (!idea.description) missing.push('description');
      if (!idea.expectedImpact) missing.push('expectedImpact');
      if (!idea.categoryId) missing.push('categoryId');
      throw new BadRequestException(
        `Draft is missing required fields: ${missing.join(', ')}`,
      );
    }

    await this.campaignsService.validateCampaignActive(idea.campaignId);
    await this.validateCategoryForCampaign(idea.categoryId, idea.campaignId);

    const submitted = await this.prisma.idea.update({
      where: { id },
      data: { status: IdeaStatus.SUBMITTED },
      include: ideaInclude,
    });

    this.logger.log({
      event: 'IDEA_DRAFT_SUBMITTED',
      ideaId: id,
      campaignId: idea.campaignId,
      submitterId: userId,
    });

    return submitted;
  }

  async findAll(filter: IdeaFilterDto) {
    const where: Prisma.IdeaWhereInput = {
      status: IdeaStatus.SUBMITTED,
    };

    if (filter.campaignId) where.campaignId = filter.campaignId;
    if (filter.categoryId) where.categoryId = filter.categoryId;
    if (filter.search) {
      where.title = { contains: filter.search, mode: 'insensitive' };
    }

    const page = filter.page ?? 1;
    const limit = filter.limit ?? 10;

    const [data, total] = await Promise.all([
      this.prisma.idea.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: ideaInclude,
      }),
      this.prisma.idea.count({ where }),
    ]);

    return {
      data,
      meta: { total, page, limit, totalPages: Math.ceil(total / limit) },
    };
  }

  async findByUser(userId: string) {
    return this.prisma.idea.findMany({
      where: { submitterId: userId },
      orderBy: { createdAt: 'desc' },
      include: ideaInclude,
    });
  }

  async findById(id: string, userId: string) {
    const idea = await this.prisma.idea.findUnique({
      where: { id },
      include: {
        ...ideaInclude,
        _count: { select: { evaluations: true, comments: true } },
      },
    });

    if (!idea) {
      throw new NotFoundException('Idea not found');
    }

    if (idea.status === IdeaStatus.DRAFT && idea.submitterId !== userId) {
      throw new ForbiddenException('Access denied');
    }

    return idea;
  }

  async validateDraftOwnership(ideaId: string, userId: string) {
    const idea = await this.prisma.idea.findUnique({
      where: { id: ideaId },
    });

    if (!idea) {
      throw new NotFoundException('Idea not found');
    }

    if (idea.submitterId !== userId) {
      throw new ForbiddenException('Access denied');
    }

    if (idea.status !== IdeaStatus.DRAFT) {
      throw new BadRequestException('Only draft ideas can be modified');
    }

    return idea;
  }

  async validateIdeaLimit(
    campaignId: string,
    userId: string,
    maxIdeasPerEmployee: number,
    excludeIdeaId?: string,
  ) {
    const where: Prisma.IdeaWhereInput = {
      campaignId,
      submitterId: userId,
    };

    if (excludeIdeaId) {
      where.id = { not: excludeIdeaId };
    }

    const count = await this.prisma.idea.count({ where });

    if (count >= maxIdeasPerEmployee) {
      throw new BadRequestException(
        'Maximum ideas limit reached for this campaign',
      );
    }
  }

  async validateCategoryForCampaign(categoryId: string, campaignId: string) {
    const category = await this.prisma.category.findFirst({
      where: {
        id: categoryId,
        active: true,
        deletedAt: null,
        OR: [{ campaignId: null }, { campaignId }],
      },
    });

    if (!category) {
      throw new BadRequestException(
        'Category is not available for this campaign',
      );
    }
  }
}
