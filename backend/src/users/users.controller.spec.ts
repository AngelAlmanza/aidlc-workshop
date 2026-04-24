import { Test, TestingModule } from '@nestjs/testing';
import { Role } from '@prisma/client';
import { UsersController } from './users.controller';
import { UsersService } from './users.service';
import { ThrottlerGuard } from '@nestjs/throttler';
import { AuthGuard } from '../auth/guards/auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';

describe('UsersController', () => {
  let controller: UsersController;

  const mockUsersService = {
    create: jest.fn(),
    findAll: jest.fn(),
    findById: jest.fn(),
    deactivate: jest.fn(),
    activate: jest.fn(),
    changeRole: jest.fn(),
    getProfile: jest.fn(),
  };

  const mockAdmin = { id: 'admin-1', role: Role.ADMIN } as any;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [UsersController],
      providers: [{ provide: UsersService, useValue: mockUsersService }],
    })
      .overrideGuard(ThrottlerGuard)
      .useValue({ canActivate: () => true })
      .overrideGuard(AuthGuard)
      .useValue({ canActivate: () => true })
      .overrideGuard(RolesGuard)
      .useValue({ canActivate: () => true })
      .compile();

    controller = module.get<UsersController>(UsersController);
    jest.clearAllMocks();
  });

  describe('registerUser', () => {
    it('should create user and return success response', async () => {
      const mockUser = { id: 'user-1', name: 'New', email: 'new@example.com', role: Role.EMPLOYEE };
      mockUsersService.create.mockResolvedValue(mockUser);

      const result = await controller.registerUser(
        { name: 'New', email: 'new@example.com', role: Role.EMPLOYEE },
        mockAdmin,
      );

      expect(result.data).toEqual(mockUser);
      expect(result.message).toBe('User registered successfully');
    });
  });

  describe('getProfile', () => {
    it('should return user profile', async () => {
      const mockProfile = { id: 'user-1', name: 'Me' };
      mockUsersService.getProfile.mockResolvedValue(mockProfile);

      const result = await controller.getProfile(mockAdmin);

      expect(result.data).toEqual(mockProfile);
    });
  });

  describe('deactivateUser', () => {
    it('should call deactivate service', async () => {
      mockUsersService.deactivate.mockResolvedValue(undefined);

      const result = await controller.deactivateUser('user-1', mockAdmin);

      expect(result.message).toBe('User deactivated successfully');
      expect(mockUsersService.deactivate).toHaveBeenCalledWith('user-1', 'admin-1');
    });
  });

  describe('changeUserRole', () => {
    it('should call changeRole service', async () => {
      mockUsersService.changeRole.mockResolvedValue(undefined);

      const result = await controller.changeUserRole(
        'user-1',
        { role: Role.PANEL_MEMBER },
        mockAdmin,
      );

      expect(result.message).toBe('User role changed successfully');
    });
  });
});
