import { Test, TestingModule } from '@nestjs/testing';
import { BadRequestException, NotFoundException } from '@nestjs/common';
import { CampaignPhase, IdeaStatus, Role } from '@prisma/client';
import { DashboardService } from './dashboard.service';
import { PrismaService } from '../prisma/prisma.service';

describe('DashboardService', () => {
  let service: DashboardService;

  const mockPrisma = {
    campaign: { findUnique: jest.fn() },
    idea: { findMany: jest.fn() },
    evaluation: { groupBy: jest.fn() },
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        DashboardService,
        { provide: PrismaService, useValue: mockPrisma },
      ],
    }).compile();

    service = module.get(DashboardService);
    jest.clearAllMocks();
  });

  describe('getCampaignDashboard', () => {
    it('should throw NotFoundException for non-existent campaign', async () => {
      mockPrisma.campaign.findUnique.mockResolvedValue(null);
      await expect(service.getCampaignDashboard('c1', Role.ADMIN)).rejects.toThrow(NotFoundException);
    });

    it('should throw BadRequestException for DRAFT phase', async () => {
      mockPrisma.campaign.findUnique.mockResolvedValue({ id: 'c1', phase: CampaignPhase.DRAFT });
      await expect(service.getCampaignDashboard('c1', Role.ADMIN)).rejects.toThrow(BadRequestException);
    });

    it('should hide scores for employees during EVALUATION', async () => {
      mockPrisma.campaign.findUnique.mockResolvedValue({ id: 'c1', name: 'Test', phase: CampaignPhase.EVALUATION });
      mockPrisma.idea.findMany.mockResolvedValue([
        { id: 'i1', title: 'Idea 1', createdAt: new Date(), category: { name: 'Cat' }, submitter: { name: 'John' } },
      ]);
      mockPrisma.evaluation.groupBy.mockResolvedValue([
        { ideaId: 'i1', _avg: { feasibilityNumeric: 2, impactNumeric: 3, innovationNumeric: 1 }, _count: { _all: 2 } },
      ]);

      const result = await service.getCampaignDashboard('c1', Role.EMPLOYEE);
      expect(result.ideas[0].avgFeasibility).toBeNull();
      expect(result.ideas[0].compositeScore).toBeNull();
    });

    it('should show scores for admin during EVALUATION', async () => {
      mockPrisma.campaign.findUnique.mockResolvedValue({ id: 'c1', name: 'Test', phase: CampaignPhase.EVALUATION });
      mockPrisma.idea.findMany.mockResolvedValue([
        { id: 'i1', title: 'Idea 1', createdAt: new Date(), category: { name: 'Cat' }, submitter: { name: 'John' } },
      ]);
      mockPrisma.evaluation.groupBy.mockResolvedValue([
        { ideaId: 'i1', _avg: { feasibilityNumeric: 2, impactNumeric: 3, innovationNumeric: 1 }, _count: { _all: 2 } },
      ]);

      const result = await service.getCampaignDashboard('c1', Role.ADMIN);
      expect(result.ideas[0].avgFeasibility).toBe(2);
      expect(result.ideas[0].compositeScore).toBe(2);
    });
  });

  describe('getLeaderboard', () => {
    it('should deny employee access during EVALUATION', async () => {
      mockPrisma.campaign.findUnique.mockResolvedValue({ id: 'c1', phase: CampaignPhase.EVALUATION });
      await expect(service.getLeaderboard('c1', 'composite', Role.EMPLOYEE)).rejects.toThrow(BadRequestException);
    });

    it('should sort by composite score and apply tie-breaking', async () => {
      mockPrisma.campaign.findUnique.mockResolvedValue({ id: 'c1', phase: CampaignPhase.CLOSED });
      const now = new Date();
      mockPrisma.idea.findMany.mockResolvedValue([
        { id: 'i1', title: 'A', createdAt: new Date(now.getTime() + 1000), category: { name: 'C1' }, submitter: { name: 'U1' } },
        { id: 'i2', title: 'B', createdAt: new Date(now.getTime()), category: { name: 'C2' }, submitter: { name: 'U2' } },
      ]);
      mockPrisma.evaluation.groupBy.mockResolvedValue([
        { ideaId: 'i1', _avg: { feasibilityNumeric: 2, impactNumeric: 2, innovationNumeric: 2 }, _count: { _all: 1 } },
        { ideaId: 'i2', _avg: { feasibilityNumeric: 2, impactNumeric: 2, innovationNumeric: 2 }, _count: { _all: 1 } },
      ]);

      const result = await service.getLeaderboard('c1', 'composite', Role.ADMIN);
      // Same score, same eval count → earlier createdAt wins
      expect(result[0].ideaId).toBe('i2');
      expect(result[0].rank).toBe(1);
      expect(result[0].isTopThree).toBe(true);
    });
  });
});
