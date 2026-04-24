import { Test, TestingModule } from '@nestjs/testing';
import { CampaignsService } from './campaigns.service';
import { PrismaService } from '../prisma/prisma.service';
import { ConfigService } from '@nestjs/config';
import { BadRequestException, NotFoundException } from '@nestjs/common';
import { CampaignPhase } from '@prisma/client';

describe('CampaignsService', () => {
  let service: CampaignsService;
  let prisma: jest.Mocked<PrismaService>;

  const mockPrisma = {
    campaign: {
      create: jest.fn(),
      findMany: jest.fn(),
      findUnique: jest.fn(),
      count: jest.fn(),
      update: jest.fn(),
    },
    category: {
      findMany: jest.fn(),
      updateMany: jest.fn(),
    },
    campaignPhaseHistory: { create: jest.fn() },
    $transaction: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CampaignsService,
        { provide: PrismaService, useValue: mockPrisma },
        { provide: ConfigService, useValue: { get: jest.fn() } },
      ],
    }).compile();

    service = module.get<CampaignsService>(CampaignsService);
    prisma = module.get(PrismaService);
    jest.clearAllMocks();
  });

  describe('create', () => {
    const futureDate = (days: number) =>
      new Date(Date.now() + days * 86400000).toISOString();

    it('should create a campaign with valid dates', async () => {
      const dto = {
        name: 'Test Campaign',
        description: 'Description',
        activeStartDate: futureDate(1),
        evaluationStartDate: futureDate(10),
        closedDate: futureDate(20),
      };
      const mockCampaign = { id: 'camp1', ...dto, phase: CampaignPhase.DRAFT };
      mockPrisma.campaign.create.mockResolvedValue(mockCampaign);

      const result = await service.create(dto, 'admin1');
      expect(result).toBeDefined();
      expect(mockPrisma.campaign.create).toHaveBeenCalled();
    });

    it('should reject dates in the past', async () => {
      const dto = {
        name: 'Test',
        description: 'Desc',
        activeStartDate: '2020-01-01T00:00:00Z',
        evaluationStartDate: futureDate(10),
        closedDate: futureDate(20),
      };
      await expect(service.create(dto, 'admin1')).rejects.toThrow(BadRequestException);
    });

    it('should reject dates out of order', async () => {
      const dto = {
        name: 'Test',
        description: 'Desc',
        activeStartDate: futureDate(10),
        evaluationStartDate: futureDate(5),
        closedDate: futureDate(20),
      };
      await expect(service.create(dto, 'admin1')).rejects.toThrow(BadRequestException);
    });
  });

  describe('findById', () => {
    it('should return campaign when found', async () => {
      const mockCampaign = { id: 'camp1', name: 'Test' };
      mockPrisma.campaign.findUnique.mockResolvedValue(mockCampaign);
      const result = await service.findById('camp1');
      expect(result).toEqual(mockCampaign);
    });

    it('should throw NotFoundException when not found', async () => {
      mockPrisma.campaign.findUnique.mockResolvedValue(null);
      await expect(service.findById('nonexistent')).rejects.toThrow(NotFoundException);
    });
  });

  describe('validateCampaignActive', () => {
    it('should return campaign when active', async () => {
      const mockCampaign = { id: 'camp1', phase: CampaignPhase.ACTIVE };
      mockPrisma.campaign.findUnique.mockResolvedValue(mockCampaign);
      const result = await service.validateCampaignActive('camp1');
      expect(result.phase).toBe(CampaignPhase.ACTIVE);
    });

    it('should throw when campaign is not active', async () => {
      mockPrisma.campaign.findUnique.mockResolvedValue({ id: 'camp1', phase: CampaignPhase.DRAFT });
      await expect(service.validateCampaignActive('camp1')).rejects.toThrow(BadRequestException);
    });
  });

  describe('checkAndTransitionCampaigns', () => {
    it('should log no-op when no campaigns need transition', async () => {
      mockPrisma.campaign.findMany.mockResolvedValue([]);
      await service.checkAndTransitionCampaigns();
      expect(mockPrisma.$transaction).not.toHaveBeenCalled();
    });

    it('should transition campaigns in a single transaction', async () => {
      const campaigns = [
        { id: 'c1', phase: CampaignPhase.DRAFT, activeStartDate: new Date('2020-01-01') },
      ];
      mockPrisma.campaign.findMany.mockResolvedValue(campaigns);
      mockPrisma.$transaction.mockImplementation(async (fn) => fn(mockPrisma));
      mockPrisma.campaign.update.mockResolvedValue({});
      mockPrisma.campaignPhaseHistory.create.mockResolvedValue({});

      await service.checkAndTransitionCampaigns();
      expect(mockPrisma.$transaction).toHaveBeenCalled();
    });
  });
});
