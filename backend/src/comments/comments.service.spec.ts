import { Test, TestingModule } from '@nestjs/testing';
import { BadRequestException, NotFoundException } from '@nestjs/common';
import { IdeaStatus } from '@prisma/client';
import { CommentsService } from './comments.service';
import { PrismaService } from '../prisma/prisma.service';

describe('CommentsService', () => {
  let service: CommentsService;

  const mockPrisma = {
    idea: { findUnique: jest.fn() },
    comment: {
      create: jest.fn(),
      findMany: jest.fn(),
      findUnique: jest.fn(),
      delete: jest.fn(),
    },
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CommentsService,
        { provide: PrismaService, useValue: mockPrisma },
      ],
    }).compile();

    service = module.get(CommentsService);
    jest.clearAllMocks();
  });

  describe('create', () => {
    it('should create a comment on a submitted idea', async () => {
      mockPrisma.idea.findUnique.mockResolvedValue({ id: 'i1', status: IdeaStatus.SUBMITTED });
      mockPrisma.comment.create.mockResolvedValue({
        id: 'c1', ideaId: 'i1', content: 'Great idea', createdAt: new Date(),
        author: { id: 'u1', name: 'John', role: 'EMPLOYEE' },
      });

      const result = await service.create({ ideaId: 'i1', content: 'Great idea' }, 'u1');
      expect(result.id).toBe('c1');
    });

    it('should throw BadRequestException for whitespace-only content', async () => {
      await expect(service.create({ ideaId: 'i1', content: '   ' }, 'u1')).rejects.toThrow(BadRequestException);
    });

    it('should throw NotFoundException for non-existent idea', async () => {
      mockPrisma.idea.findUnique.mockResolvedValue(null);
      await expect(service.create({ ideaId: 'i1', content: 'test' }, 'u1')).rejects.toThrow(NotFoundException);
    });

    it('should throw BadRequestException for draft idea', async () => {
      mockPrisma.idea.findUnique.mockResolvedValue({ id: 'i1', status: IdeaStatus.DRAFT });
      await expect(service.create({ ideaId: 'i1', content: 'test' }, 'u1')).rejects.toThrow(BadRequestException);
    });
  });

  describe('findByIdea', () => {
    it('should return comments ordered by createdAt', async () => {
      mockPrisma.idea.findUnique.mockResolvedValue({ id: 'i1' });
      mockPrisma.comment.findMany.mockResolvedValue([
        { id: 'c1', ideaId: 'i1', content: 'First', createdAt: new Date(), author: { id: 'u1', name: 'A', role: 'EMPLOYEE' } },
      ]);

      const result = await service.findByIdea('i1');
      expect(result).toHaveLength(1);
    });
  });

  describe('delete', () => {
    it('should delete comment and log', async () => {
      mockPrisma.comment.findUnique.mockResolvedValue({ id: 'c1', content: 'Bad', authorId: 'u2', ideaId: 'i1' });
      mockPrisma.comment.delete.mockResolvedValue({});

      await service.delete('c1', 'admin1');
      expect(mockPrisma.comment.delete).toHaveBeenCalledWith({ where: { id: 'c1' } });
    });

    it('should throw NotFoundException for non-existent comment', async () => {
      mockPrisma.comment.findUnique.mockResolvedValue(null);
      await expect(service.delete('c1', 'admin1')).rejects.toThrow(NotFoundException);
    });
  });
});
