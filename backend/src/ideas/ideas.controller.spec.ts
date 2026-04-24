import { Test, TestingModule } from '@nestjs/testing';
import { IdeasController } from './ideas.controller';
import { IdeasService } from './ideas.service';

describe('IdeasController', () => {
  let controller: IdeasController;

  const mockService = {
    create: jest.fn(),
    saveDraft: jest.fn(),
    findByUser: jest.fn(),
    findAll: jest.fn(),
    findById: jest.fn(),
    updateDraft: jest.fn(),
    submitDraft: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [IdeasController],
      providers: [{ provide: IdeasService, useValue: mockService }],
    }).compile();

    controller = module.get<IdeasController>(IdeasController);
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('create', () => {
    it('should call service.create and return wrapped response', async () => {
      const mockIdea = { id: 'idea1', title: 'Test' };
      mockService.create.mockResolvedValue(mockIdea);

      const result = await controller.create(
        { title: 'Test', description: 'D', expectedImpact: 'H', campaignId: 'c1', categoryId: 'cat1' },
        { id: 'user1' } as any,
      );
      expect(result.data).toEqual(mockIdea);
      expect(result.message).toBe('Idea submitted successfully');
    });
  });

  describe('saveDraft', () => {
    it('should call service.saveDraft', async () => {
      const mockDraft = { id: 'idea1', status: 'DRAFT' };
      mockService.saveDraft.mockResolvedValue(mockDraft);

      const result = await controller.saveDraft({ campaignId: 'c1' } as any, { id: 'user1' } as any);
      expect(result.data).toEqual(mockDraft);
    });
  });

  describe('findMyIdeas', () => {
    it('should call service.findByUser', async () => {
      mockService.findByUser.mockResolvedValue([]);
      const result = await controller.findMyIdeas({ id: 'user1' } as any);
      expect(result.data).toEqual([]);
    });
  });

  describe('findOne', () => {
    it('should call service.findById', async () => {
      const mockIdea = { id: 'idea1' };
      mockService.findById.mockResolvedValue(mockIdea);
      const result = await controller.findOne('idea1', { id: 'user1' } as any);
      expect(result.data).toEqual(mockIdea);
    });
  });
});
