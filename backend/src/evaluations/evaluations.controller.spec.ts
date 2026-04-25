import { Test, TestingModule } from '@nestjs/testing';
import { EvaluationsController } from './evaluations.controller';
import { EvaluationsService } from './evaluations.service';
import { AuthGuard } from '../auth/guards/auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { ScoreValue } from '@prisma/client';

describe('EvaluationsController', () => {
  let controller: EvaluationsController;
  let service: EvaluationsService;

  const mockService = {
    create: jest.fn(),
    getAggregatedScores: jest.fn(),
    getEvaluatorBreakdown: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [EvaluationsController],
      providers: [{ provide: EvaluationsService, useValue: mockService }],
    })
      .overrideGuard(AuthGuard).useValue({ canActivate: () => true })
      .overrideGuard(RolesGuard).useValue({ canActivate: () => true })
      .compile();

    controller = module.get(EvaluationsController);
    service = module.get(EvaluationsService);
    jest.clearAllMocks();
  });

  it('should submit evaluation', async () => {
    const dto = { ideaId: 'i1', feasibility: ScoreValue.HIGH, impact: ScoreValue.MEDIUM, innovation: ScoreValue.LOW };
    const user = { id: 'u1' } as any;
    mockService.create.mockResolvedValue({ id: 'e1' });

    const result = await controller.submitEvaluation(dto, user);
    expect(result.data.id).toBe('e1');
    expect(mockService.create).toHaveBeenCalledWith(dto, 'u1');
  });

  it('should get aggregated scores', async () => {
    const user = { id: 'u1', role: 'ADMIN' } as any;
    mockService.getAggregatedScores.mockResolvedValue({ ideaId: 'i1', compositeScore: 2.5 });

    const result = await controller.getIdeaEvaluations('i1', user);
    expect(result.data.compositeScore).toBe(2.5);
  });

  it('should get evaluator breakdown', async () => {
    mockService.getEvaluatorBreakdown.mockResolvedValue([{ evaluatorName: 'John' }]);

    const result = await controller.getEvaluatorBreakdown('i1');
    expect(result.data).toHaveLength(1);
  });
});
