import { Test, TestingModule } from '@nestjs/testing';
import { Role } from '@prisma/client';
import { CategoriesController } from './categories.controller';
import { CategoriesService } from './categories.service';
import { ThrottlerGuard } from '@nestjs/throttler';
import { AuthGuard } from '../auth/guards/auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';

describe('CategoriesController', () => {
  let controller: CategoriesController;

  const mockCategoriesService = {
    findAll: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    deactivate: jest.fn(),
  };

  const mockAdmin = { id: 'admin-1', role: Role.ADMIN } as any;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [CategoriesController],
      providers: [{ provide: CategoriesService, useValue: mockCategoriesService }],
    })
      .overrideGuard(ThrottlerGuard)
      .useValue({ canActivate: () => true })
      .overrideGuard(AuthGuard)
      .useValue({ canActivate: () => true })
      .overrideGuard(RolesGuard)
      .useValue({ canActivate: () => true })
      .compile();

    controller = module.get<CategoriesController>(CategoriesController);
    jest.clearAllMocks();
  });

  describe('listCategories', () => {
    it('should return categories', async () => {
      const mockCategories = [{ id: 'cat-1', name: 'Innovation' }];
      mockCategoriesService.findAll.mockResolvedValue(mockCategories);

      const result = await controller.listCategories(mockAdmin);

      expect(result.data).toEqual(mockCategories);
      expect(mockCategoriesService.findAll).toHaveBeenCalledWith(Role.ADMIN);
    });
  });

  describe('createCategory', () => {
    it('should create and return category', async () => {
      const mockCategory = { id: 'cat-1', name: 'New Cat' };
      mockCategoriesService.create.mockResolvedValue(mockCategory);

      const result = await controller.createCategory(
        { name: 'New Cat' },
        mockAdmin,
      );

      expect(result.data).toEqual(mockCategory);
      expect(result.message).toBe('Category created successfully');
    });
  });

  describe('updateCategory', () => {
    it('should update and return category', async () => {
      const mockCategory = { id: 'cat-1', name: 'Updated' };
      mockCategoriesService.update.mockResolvedValue(mockCategory);

      const result = await controller.updateCategory(
        'cat-1',
        { name: 'Updated' },
        mockAdmin,
      );

      expect(result.data).toEqual(mockCategory);
    });
  });

  describe('deactivateCategory', () => {
    it('should deactivate category', async () => {
      mockCategoriesService.deactivate.mockResolvedValue(undefined);

      const result = await controller.deactivateCategory('cat-1', mockAdmin);

      expect(result.message).toBe('Category deactivated successfully');
    });
  });
});
