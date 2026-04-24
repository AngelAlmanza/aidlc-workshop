import { Test, TestingModule } from '@nestjs/testing';
import { ConflictException, NotFoundException } from '@nestjs/common';
import { Role } from '@prisma/client';
import { CategoriesService } from './categories.service';
import { PrismaService } from '../prisma/prisma.service';

describe('CategoriesService', () => {
  let service: CategoriesService;

  const mockPrisma = {
    category: {
      findFirst: jest.fn(),
      findMany: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
    },
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CategoriesService,
        { provide: PrismaService, useValue: mockPrisma },
      ],
    }).compile();

    service = module.get<CategoriesService>(CategoriesService);
    jest.clearAllMocks();
  });

  describe('create', () => {
    it('should create a category', async () => {
      mockPrisma.category.findFirst.mockResolvedValue(null);
      mockPrisma.category.create.mockResolvedValue({
        id: 'cat-1',
        name: 'Innovation',
        description: null,
        active: true,
        campaignId: null,
      });

      const result = await service.create({ name: 'Innovation' }, 'admin-1');

      expect(result.name).toBe('Innovation');
      expect(result.campaignId).toBeNull();
    });

    it('should throw ConflictException on duplicate name (case-insensitive)', async () => {
      mockPrisma.category.findFirst.mockResolvedValue({ id: 'existing' });

      await expect(
        service.create({ name: 'innovation' }, 'admin-1'),
      ).rejects.toThrow(ConflictException);
    });
  });

  describe('findAll', () => {
    it('should return only active categories for non-admin', async () => {
      mockPrisma.category.findMany.mockResolvedValue([]);

      await service.findAll(Role.EMPLOYEE);

      expect(mockPrisma.category.findMany).toHaveBeenCalledWith({
        where: { deletedAt: null, active: true },
        orderBy: { name: 'asc' },
      });
    });

    it('should return all categories for admin', async () => {
      mockPrisma.category.findMany.mockResolvedValue([]);

      await service.findAll(Role.ADMIN);

      expect(mockPrisma.category.findMany).toHaveBeenCalledWith({
        where: { deletedAt: null },
        orderBy: { name: 'asc' },
      });
    });
  });

  describe('update', () => {
    it('should update category', async () => {
      mockPrisma.category.findFirst
        .mockResolvedValueOnce({ id: 'cat-1', name: 'Old Name' })
        .mockResolvedValueOnce(null);
      mockPrisma.category.update.mockResolvedValue({
        id: 'cat-1',
        name: 'New Name',
      });

      const result = await service.update(
        'cat-1',
        { name: 'New Name', description: 'Updated' },
        'admin-1',
      );

      expect(result.name).toBe('New Name');
    });

    it('should throw ConflictException when name conflicts with another category', async () => {
      mockPrisma.category.findFirst
        .mockResolvedValueOnce({ id: 'cat-1', name: 'Cat A' })
        .mockResolvedValueOnce({ id: 'cat-2', name: 'Cat B' });

      await expect(
        service.update('cat-1', { name: 'Cat B' }, 'admin-1'),
      ).rejects.toThrow(ConflictException);
    });

    it('should throw NotFoundException when category not found', async () => {
      mockPrisma.category.findFirst.mockResolvedValue(null);

      await expect(
        service.update('unknown', { name: 'Test' }, 'admin-1'),
      ).rejects.toThrow(NotFoundException);
    });
  });

  describe('deactivate', () => {
    it('should deactivate category', async () => {
      mockPrisma.category.findFirst.mockResolvedValue({ id: 'cat-1' });
      mockPrisma.category.update.mockResolvedValue({});

      await service.deactivate('cat-1', 'admin-1');

      expect(mockPrisma.category.update).toHaveBeenCalledWith({
        where: { id: 'cat-1' },
        data: { active: false },
      });
    });

    it('should throw NotFoundException when category not found', async () => {
      mockPrisma.category.findFirst.mockResolvedValue(null);

      await expect(service.deactivate('unknown', 'admin-1')).rejects.toThrow(
        NotFoundException,
      );
    });
  });
});
