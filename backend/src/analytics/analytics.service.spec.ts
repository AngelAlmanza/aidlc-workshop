import { Test, TestingModule } from '@nestjs/testing';
import { BadRequestException, NotFoundException } from '@nestjs/common';
import { CampaignPhase, IdeaStatus, ScoreValue } from '@prisma/client';
import { AnalyticsService } from './analytics.service';
import { PrismaService } from '../prisma/prisma.service';

describe('AnalyticsService', () => {
  let service: AnalyticsService;

  const mockPrisma = {
    campaign: { findUnique: jest.fn() },
    idea: { findMany: jest.fn() },
    evaluation: { groupBy: jest.fn(), findMany: jest.fn() },
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AnalyticsService,
        { provide: PrismaService, useValue: mockPrisma },
      ],
    }).compile();

    service = module.get(AnalyticsService);
    jest.clearAllMocks();
  });

  describe('getCampaignAnalytics', () => {
    it('should throw NotFoundException for non-existent campaign', async () => {
      mockPrisma.campaign.findUnique.mockResolvedValue(null);
      await expect(service.getCampaignAnalytics('c1')).rejects.toThrow(NotFoundException);
    });

    it('should throw BadRequestException for DRAFT phase', async () => {
      mockPrisma.campaign.findUnique.mockResolvedValue({ id: 'c1', phase: CampaignPhase.DRAFT });
      await expect(service.getCampaignAnalytics('c1')).rejects.toThrow(BadRequestException);
    });

    it('should return analytics with score distribution', async () => {
      mockPrisma.campaign.findUnique.mockResolvedValue({ id: 'c1', name: 'Test', phase: CampaignPhase.CLOSED });
      mockPrisma.idea.findMany.mockResolvedValue([
        { id: 'i1', title: 'A', createdAt: new Date(), category: { name: 'C1' }, submitter: { name: 'U1' } },
      ]);
      mockPrisma.evaluation.groupBy.mockResolvedValue([
        { ideaId: 'i1', _avg: { feasibilityNumeric: 3, impactNumeric: 2, innovationNumeric: 1 }, _count: { _all: 2 } },
      ]);
      mockPrisma.evaluation.findMany
        .mockResolvedValueOnce([
          { feasibility: ScoreValue.HIGH, impact: ScoreValue.MEDIUM, innovation: ScoreValue.LOW },
          { feasibility: ScoreValue.HIGH, impact: ScoreValue.MEDIUM, innovation: ScoreValue.LOW },
        ])
        .mockResolvedValueOnce([{ evaluatorId: 'e1' }, { evaluatorId: 'e2' }]);

      const result = await service.getCampaignAnalytics('c1');
      expect(result.summary.totalIdeas).toBe(1);
      expect(result.summary.totalEvaluations).toBe(2);
      expect(result.dimensionDistribution.feasibility.high).toBe(2);
      expect(result.dimensionDistribution.innovation.low).toBe(2);
    });
  });

  describe('generateCsvExport', () => {
    it('should throw BadRequestException for non-CLOSED campaign', async () => {
      mockPrisma.campaign.findUnique.mockResolvedValue({ id: 'c1', phase: CampaignPhase.EVALUATION });
      await expect(service.generateCsvExport('c1')).rejects.toThrow(BadRequestException);
    });

    it('should generate CSV with BOM', async () => {
      mockPrisma.campaign.findUnique.mockResolvedValue({ id: 'c1', name: 'Test', phase: CampaignPhase.CLOSED });
      mockPrisma.idea.findMany.mockResolvedValue([
        { id: 'i1', title: 'Idea "One"', createdAt: new Date(), category: { name: 'Cat' }, submitter: { name: 'John' } },
      ]);
      mockPrisma.evaluation.groupBy.mockResolvedValue([
        { ideaId: 'i1', _avg: { feasibilityNumeric: 2, impactNumeric: 2, innovationNumeric: 2 }, _count: { _all: 1 } },
      ]);
      mockPrisma.evaluation.findMany
        .mockResolvedValueOnce([{ feasibility: ScoreValue.MEDIUM, impact: ScoreValue.MEDIUM, innovation: ScoreValue.MEDIUM }])
        .mockResolvedValueOnce([{ evaluatorId: 'e1' }]);

      const buffer = await service.generateCsvExport('c1');
      const csv = buffer.toString('utf-8');
      expect(csv.startsWith('\uFEFF')).toBe(true);
      expect(csv).toContain('Idea ""One""'); // escaped quotes
      expect(csv).toContain('Composite Score');
    });
  });

  describe('getCampaignSlug', () => {
    it('should slugify campaign name', () => {
      expect(service.getCampaignSlug('Innovation Challenge 2026')).toBe('innovation-challenge-2026');
    });
  });
});
