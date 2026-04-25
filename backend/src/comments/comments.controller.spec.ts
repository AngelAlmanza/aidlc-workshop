import { Test, TestingModule } from '@nestjs/testing';
import { CommentsController } from './comments.controller';
import { CommentsService } from './comments.service';
import { AuthGuard } from '../auth/guards/auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';

describe('CommentsController', () => {
  let controller: CommentsController;

  const mockService = {
    create: jest.fn(),
    findByIdea: jest.fn(),
    delete: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [CommentsController],
      providers: [{ provide: CommentsService, useValue: mockService }],
    })
      .overrideGuard(AuthGuard).useValue({ canActivate: () => true })
      .overrideGuard(RolesGuard).useValue({ canActivate: () => true })
      .compile();

    controller = module.get(CommentsController);
    jest.clearAllMocks();
  });

  it('should create comment', async () => {
    const user = { id: 'u1' } as any;
    mockService.create.mockResolvedValue({ id: 'c1', content: 'Nice' });

    const result = await controller.createComment({ ideaId: 'i1', content: 'Nice' }, user);
    expect(result.data.id).toBe('c1');
  });

  it('should list comments', async () => {
    mockService.findByIdea.mockResolvedValue([{ id: 'c1' }]);

    const result = await controller.listComments('i1');
    expect(result.data).toHaveLength(1);
  });

  it('should delete comment', async () => {
    const admin = { id: 'a1' } as any;
    mockService.delete.mockResolvedValue(undefined);

    await controller.deleteComment('c1', admin);
    expect(mockService.delete).toHaveBeenCalledWith('c1', 'a1');
  });
});
