import { Test, TestingModule } from '@nestjs/testing';
import { ConfigService } from '@nestjs/config';
import { BadgeType, IdeaStatus } from '@prisma/client';
import { RecognitionService } from './recognition.service';
import { PrismaService } from '../prisma/prisma.service';
import { NOTIFICATIONS_SERVICE } from '../notifications/notifications.interface';

describe('RecognitionService', () => {
  let service: RecognitionService;

  const mockPrisma = {
    recognition: { count: jest.fn(), findMany: jest.fn(), findUnique: jest.fn() },
    idea: { findMany: jest.fn() },
    evaluation: { groupBy: jest.fn() },
    campaign: { findUnique: jest.fn() },
    $transaction: jest.fn(),
  };
  const mockNotifications = {
    sendBulkRecognitionEmails: jest.fn().mockResolvedValue(undefined),
  };
  const mockConfig = { get: jest.fn().mockReturnValue('TestOrg') };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        RecognitionService,
        { provide: PrismaService, useValue: mockPrisma },
        { provide: NOTIFICATIONS_SERVICE, useValue: mockNotifications },
        { provide: ConfigService, useValue: mockConfig },
      ],
    }).compile();

    service = module.get(RecognitionService);
    jest.clearAllMocks();
  });

  describe('identifyAndPersistRecognition', () => {
    it('should skip if recognition already exists (idempotent)', async () => {
      mockPrisma.recognition.count.mockResolvedValue(3);
      await service.identifyAndPersistRecognition('c1');
      expect(mockPrisma.$transaction).not.toHaveBeenCalled();
    });

    it('should skip if no evaluated ideas', async () => {
      mockPrisma.recognition.count.mockResolvedValue(0);
      mockPrisma.idea.findMany.mockResolvedValue([{ id: 'i1' }]);
      mockPrisma.evaluation.groupBy.mockResolvedValue([]);
      await service.identifyAndPersistRecognition('c1');
      expect(mockPrisma.$transaction).not.toHaveBeenCalled();
    });

    it('should create recognition for top 3 ideas', async () => {
      mockPrisma.recognition.count.mockResolvedValue(0);
      const now = new Date();
      mockPrisma.idea.findMany.mockResolvedValue([
        { id: 'i1', submitterId: 'u1', createdAt: new Date(now.getTime()) },
        { id: 'i2', submitterId: 'u2', createdAt: new Date(now.getTime() + 1000) },
        { id: 'i3', submitterId: 'u3', createdAt: new Date(now.getTime() + 2000) },
      ]);
      mockPrisma.evaluation.groupBy.mockResolvedValue([
        { ideaId: 'i1', _avg: { feasibilityNumeric: 3, impactNumeric: 3, innovationNumeric: 3 }, _count: { _all: 5 } },
        { ideaId: 'i2', _avg: { feasibilityNumeric: 2, impactNumeric: 2, innovationNumeric: 2 }, _count: { _all: 3 } },
        { ideaId: 'i3', _avg: { feasibilityNumeric: 1, impactNumeric: 1, innovationNumeric: 1 }, _count: { _all: 2 } },
      ]);
      mockPrisma.$transaction.mockResolvedValue([]);

      await service.identifyAndPersistRecognition('c1');
      expect(mockPrisma.$transaction).toHaveBeenCalled();
      expect(mockNotifications.sendBulkRecognitionEmails).toHaveBeenCalledWith('c1');
    });

    it('should handle fewer than 3 evaluated ideas', async () => {
      mockPrisma.recognition.count.mockResolvedValue(0);
      mockPrisma.idea.findMany.mockResolvedValue([
        { id: 'i1', submitterId: 'u1', createdAt: new Date() },
      ]);
      mockPrisma.evaluation.groupBy.mockResolvedValue([
        { ideaId: 'i1', _avg: { feasibilityNumeric: 2, impactNumeric: 2, innovationNumeric: 2 }, _count: { _all: 1 } },
      ]);
      mockPrisma.$transaction.mockResolvedValue([]);

      await service.identifyAndPersistRecognition('c1');
      // Should create only 1 recognition (GOLD)
      const txArg = mockPrisma.$transaction.mock.calls[0][0];
      expect(txArg).toHaveLength(1);
    });
  });

  describe('getCertificateData', () => {
    it('should return certificate data with organization name', async () => {
      mockPrisma.recognition.findUnique.mockResolvedValue({
        id: 'r1', badge: BadgeType.GOLD, compositeScore: 2.8,
        idea: { title: 'Great Idea' },
        campaign: { name: 'Innovation 2026', closedDate: new Date('2026-04-01') },
        user: { name: 'John Doe' },
      });

      const result = await service.getCertificateData('r1');
      expect(result.recipientName).toBe('John Doe');
      expect(result.rank).toBe(1);
      expect(result.organizationName).toBe('TestOrg');
    });

    it('should throw NotFoundException for non-existent recognition', async () => {
      mockPrisma.recognition.findUnique.mockResolvedValue(null);
      await expect(service.getCertificateData('r1')).rejects.toThrow();
    });
  });
});
