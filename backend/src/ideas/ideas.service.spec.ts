import { Test, TestingModule } from '@nestjs/testing';
import { IdeasService } from './ideas.service';
import { PrismaService } from '../prisma/prisma.service';
import { CampaignsService } from '../campaigns/campaigns.service';
import { BadRequestException, NotFoundException, ForbiddenException } from '@nestjs/common';
import { IdeaStatus, CampaignPhase } from '@prisma/client';

describe('IdeasService', () => {
  let service: IdeasService;

  const mockPrisma = {
    idea: {
      create: jest.fn(),
      findMany: jest.fn(),
      findUnique: jest.fn(),
      update: jest.fn(),
      count: jest.fn(),
    },
    category: { findFirst: jest.fn() },
    file: { count: jest.fn() },
  };

  const mockCampaignsService = {
    validateCampaignActive: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        IdeasService,
        { provide: PrismaService, useValue: mockPrisma },
        { provide: CampaignsService, useValue: mockCampaignsService },
      ],
    }).compile();

    service = module.get<IdeasService>(IdeasService);
    jest.clearAllMocks();
  });

  describe('create', () => {
    it('should create a submitted idea', async () => {
      mockCampaignsService.validateCampaignActive.mockResolvedValue({
        id: 'camp1', phase: CampaignPhase.ACTIVE, maxIdeasPerEmployee: 5,
      });
      mockPrisma.category.findFirst.mockResolvedValue({ id: 'cat1' });
      mockPrisma.idea.count.mockResolvedValue(0);
      mockPrisma.idea.create.mockResolvedValue({ id: 'idea1', status: IdeaStatus.SUBMITTED });

      const result = await service.create({
        title: 'Test', description: 'Desc', expectedImpact: 'High',
        campaignId: 'camp1', categoryId: 'cat1',
      }, 'user1');

      expect(result.status).toBe(IdeaStatus.SUBMITTED);
    });

    it('should reject when idea limit reached', async () => {
      mockCampaignsService.validateCampaignActive.mockResolvedValue({
        id: 'camp1', phase: CampaignPhase.ACTIVE, maxIdeasPerEmployee: 1,
      });
      mockPrisma.category.findFirst.mockResolvedValue({ id: 'cat1' });
      mockPrisma.idea.count.mockResolvedValue(1);

      await expect(service.create({
        title: 'Test', description: 'Desc', expectedImpact: 'High',
        campaignId: 'camp1', categoryId: 'cat1',
      }, 'user1')).rejects.toThrow(BadRequestException);
    });
  });

  describe('validateDraftOwnership', () => {
    it('should return idea when user is owner and status is DRAFT', async () => {
      mockPrisma.idea.findUnique.mockResolvedValue({
        id: 'idea1', submitterId: 'user1', status: IdeaStatus.DRAFT,
      });
      const result = await service.validateDraftOwnership('idea1', 'user1');
      expect(result.id).toBe('idea1');
    });

    it('should throw NotFoundException when idea not found', async () => {
      mockPrisma.idea.findUnique.mockResolvedValue(null);
      await expect(service.validateDraftOwnership('x', 'user1')).rejects.toThrow(NotFoundException);
    });

    it('should throw ForbiddenException when not owner', async () => {
      mockPrisma.idea.findUnique.mockResolvedValue({
        id: 'idea1', submitterId: 'other', status: IdeaStatus.DRAFT,
      });
      await expect(service.validateDraftOwnership('idea1', 'user1')).rejects.toThrow(ForbiddenException);
    });

    it('should throw BadRequestException when not draft', async () => {
      mockPrisma.idea.findUnique.mockResolvedValue({
        id: 'idea1', submitterId: 'user1', status: IdeaStatus.SUBMITTED,
      });
      await expect(service.validateDraftOwnership('idea1', 'user1')).rejects.toThrow(BadRequestException);
    });
  });

  describe('submitDraft', () => {
    it('should reject incomplete draft', async () => {
      mockPrisma.idea.findUnique.mockResolvedValue({
        id: 'idea1', submitterId: 'user1', status: IdeaStatus.DRAFT,
        title: '', description: 'Desc', expectedImpact: 'High', categoryId: 'cat1',
        campaignId: 'camp1',
      });
      await expect(service.submitDraft('idea1', 'user1')).rejects.toThrow(BadRequestException);
    });
  });

  describe('findById', () => {
    it('should throw ForbiddenException for non-owner viewing draft', async () => {
      mockPrisma.idea.findUnique.mockResolvedValue({
        id: 'idea1', submitterId: 'other', status: IdeaStatus.DRAFT,
      });
      await expect(service.findById('idea1', 'user1')).rejects.toThrow(ForbiddenException);
    });
  });

  describe('validateCategoryForCampaign', () => {
    it('should pass when category is available', async () => {
      mockPrisma.category.findFirst.mockResolvedValue({ id: 'cat1' });
      await expect(service.validateCategoryForCampaign('cat1', 'camp1')).resolves.not.toThrow();
    });

    it('should throw when category not available', async () => {
      mockPrisma.category.findFirst.mockResolvedValue(null);
      await expect(service.validateCategoryForCampaign('cat1', 'camp1')).rejects.toThrow(BadRequestException);
    });
  });
});
