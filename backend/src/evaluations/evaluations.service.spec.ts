import { Test, TestingModule } from '@nestjs/testing';
import { BadRequestException, ConflictException, ForbiddenException, NotFoundException } from '@nestjs/common';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { CampaignPhase, IdeaStatus, Role, ScoreValue } from '@prisma/client';
import { EvaluationsService } from './evaluations.service';
import { PrismaService } from '../prisma/prisma.service';

describe('EvaluationsService', () => {
  let service: EvaluationsService;
  let eventEmitter: EventEmitter2;

  const mockPrisma = {
    idea: { findUnique: jest.fn() },
    evaluation: {
      findUnique: jest.fn(),
      create: jest.fn(),
      aggregate: jest.fn(),
      findMany: jest.fn(),
    },
  };
  const mockEventEmitter = { emit: jest.fn() };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        EvaluationsService,
        { provide: PrismaService, useValue: mockPrisma },
        { provide: EventEmitter2, useValue: mockEventEmitter },
      ],
    }).compile();

    service = module.get(EvaluationsService);
    eventEmitter = module.get(EventEmitter2);
    jest.clearAllMocks();
  });

  describe('create', () => {
    const dto = { ideaId: 'i1', feasibility: ScoreValue.HIGH, impact: ScoreValue.MEDIUM, innovation: ScoreValue.LOW };

    it('should create evaluation and emit event', async () => {
      mockPrisma.idea.findUnique.mockResolvedValue({
        id: 'i1', status: IdeaStatus.SUBMITTED, submitterId: 'u2', campaignId: 'c1',
        campaign: { phase: CampaignPhase.EVALUATION },
      });
      mockPrisma.evaluation.findUnique.mockResolvedValue(null);
      mockPrisma.evaluation.create.mockResolvedValue({ id: 'e1', ...dto });

      const result = await service.create(dto, 'u1');
      expect(result.id).toBe('e1');
      expect(mockEventEmitter.emit).toHaveBeenCalledWith('evaluation.created', { campaignId: 'c1', ideaId: 'i1' });
    });

    it('should throw NotFoundException for non-existent idea', async () => {
      mockPrisma.idea.findUnique.mockResolvedValue(null);
      await expect(service.create(dto, 'u1')).rejects.toThrow(NotFoundException);
    });

    it('should throw BadRequestException for draft idea', async () => {
      mockPrisma.idea.findUnique.mockResolvedValue({
        id: 'i1', status: IdeaStatus.DRAFT, submitterId: 'u2', campaignId: 'c1',
        campaign: { phase: CampaignPhase.EVALUATION },
      });
      await expect(service.create(dto, 'u1')).rejects.toThrow(BadRequestException);
    });

    it('should throw BadRequestException for wrong campaign phase', async () => {
      mockPrisma.idea.findUnique.mockResolvedValue({
        id: 'i1', status: IdeaStatus.SUBMITTED, submitterId: 'u2', campaignId: 'c1',
        campaign: { phase: CampaignPhase.ACTIVE },
      });
      await expect(service.create(dto, 'u1')).rejects.toThrow(BadRequestException);
    });

    it('should throw ForbiddenException for own idea', async () => {
      mockPrisma.idea.findUnique.mockResolvedValue({
        id: 'i1', status: IdeaStatus.SUBMITTED, submitterId: 'u1', campaignId: 'c1',
        campaign: { phase: CampaignPhase.EVALUATION },
      });
      await expect(service.create(dto, 'u1')).rejects.toThrow(ForbiddenException);
    });

    it('should throw ConflictException for duplicate evaluation', async () => {
      mockPrisma.idea.findUnique.mockResolvedValue({
        id: 'i1', status: IdeaStatus.SUBMITTED, submitterId: 'u2', campaignId: 'c1',
        campaign: { phase: CampaignPhase.EVALUATION },
      });
      mockPrisma.evaluation.findUnique.mockResolvedValue({ id: 'existing' });
      await expect(service.create(dto, 'u1')).rejects.toThrow(ConflictException);
    });
  });

  describe('getAggregatedScores', () => {
    it('should return null scores for employee during evaluation phase', async () => {
      mockPrisma.idea.findUnique.mockResolvedValue({
        id: 'i1', title: 'Test', campaign: { phase: CampaignPhase.EVALUATION },
      });
      mockPrisma.evaluation.aggregate.mockResolvedValue({
        _avg: { feasibilityNumeric: 2, impactNumeric: 2, innovationNumeric: 2 },
        _count: { _all: 3 },
      });
      mockPrisma.evaluation.findUnique.mockResolvedValue(null);

      const result = await service.getAggregatedScores('i1', 'u1', Role.EMPLOYEE);
      expect(result.avgFeasibility).toBeNull();
      expect(result.compositeScore).toBeNull();
    });

    it('should return scores for admin during evaluation phase', async () => {
      mockPrisma.idea.findUnique.mockResolvedValue({
        id: 'i1', title: 'Test', campaign: { phase: CampaignPhase.EVALUATION },
      });
      mockPrisma.evaluation.aggregate.mockResolvedValue({
        _avg: { feasibilityNumeric: 2, impactNumeric: 3, innovationNumeric: 1 },
        _count: { _all: 2 },
      });
      mockPrisma.evaluation.findUnique.mockResolvedValue(null);

      const result = await service.getAggregatedScores('i1', 'u1', Role.ADMIN);
      expect(result.avgFeasibility).toBe(2);
      expect(result.avgImpact).toBe(3);
      expect(result.avgInnovation).toBe(1);
      expect(result.compositeScore).toBe(2);
    });
  });
});
