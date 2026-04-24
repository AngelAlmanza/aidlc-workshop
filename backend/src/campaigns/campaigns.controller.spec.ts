import { Test, TestingModule } from '@nestjs/testing';
import { CampaignsController } from './campaigns.controller';
import { CampaignsService } from './campaigns.service';

describe('CampaignsController', () => {
  let controller: CampaignsController;
  let service: jest.Mocked<CampaignsService>;

  const mockService = {
    create: jest.fn(),
    findAll: jest.fn(),
    findById: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [CampaignsController],
      providers: [{ provide: CampaignsService, useValue: mockService }],
    }).compile();

    controller = module.get<CampaignsController>(CampaignsController);
    service = module.get(CampaignsService);
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('create', () => {
    it('should call service.create and return wrapped response', async () => {
      const dto = { name: 'Test', description: 'Desc', activeStartDate: '', evaluationStartDate: '', closedDate: '' };
      const mockCampaign = { id: 'c1', ...dto };
      mockService.create.mockResolvedValue(mockCampaign);

      const result = await controller.create(dto as any, { id: 'admin1' } as any);
      expect(result.data).toEqual(mockCampaign);
      expect(result.message).toBe('Campaign created successfully');
    });
  });

  describe('findAll', () => {
    it('should call service.findAll with filter', async () => {
      const mockResult = { data: [], meta: { total: 0, page: 1, limit: 10, totalPages: 0 } };
      mockService.findAll.mockResolvedValue(mockResult);

      const result = await controller.findAll({ page: 1, limit: 10 });
      expect(result).toEqual(mockResult);
    });
  });

  describe('findOne', () => {
    it('should call service.findById and return wrapped response', async () => {
      const mockCampaign = { id: 'c1', name: 'Test' };
      mockService.findById.mockResolvedValue(mockCampaign);

      const result = await controller.findOne('c1');
      expect(result.data).toEqual(mockCampaign);
    });
  });
});
