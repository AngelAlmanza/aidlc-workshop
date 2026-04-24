import { Test, TestingModule } from '@nestjs/testing';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { ThrottlerGuard } from '@nestjs/throttler';

describe('AuthController', () => {
  let controller: AuthController;
  let authService: AuthService;

  const mockAuthService = {
    validateCredentials: jest.fn(),
    invalidateSession: jest.fn(),
    changePassword: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [AuthController],
      providers: [{ provide: AuthService, useValue: mockAuthService }],
    })
      .overrideGuard(ThrottlerGuard)
      .useValue({ canActivate: () => true })
      .compile();

    controller = module.get<AuthController>(AuthController);
    authService = module.get<AuthService>(AuthService);
    jest.clearAllMocks();
  });

  describe('login', () => {
    it('should call validateCredentials and return session', async () => {
      const mockSession = {
        token: 'mock-token',
        expiresAt: '2026-04-25T00:00:00Z',
        user: { id: '1', name: 'Test', email: 'test@example.com', role: 'EMPLOYEE' },
        requiresPasswordChange: false,
      };
      mockAuthService.validateCredentials.mockResolvedValue(mockSession);

      const result = await controller.login(
        { email: 'test@example.com', password: 'password' },
        '127.0.0.1',
      );

      expect(result.token).toBe('mock-token');
      expect(mockAuthService.validateCredentials).toHaveBeenCalledWith(
        'test@example.com',
        'password',
        '127.0.0.1',
      );
    });
  });

  describe('logout', () => {
    it('should call invalidateSession', async () => {
      mockAuthService.invalidateSession.mockResolvedValue(undefined);

      await controller.logout('session-1');

      expect(mockAuthService.invalidateSession).toHaveBeenCalledWith('session-1');
    });
  });

  describe('changePassword', () => {
    it('should call changePassword and return success message', async () => {
      mockAuthService.changePassword.mockResolvedValue(undefined);
      const mockUser = { id: 'user-1', requiresPasswordChange: false } as any;

      const result = await controller.changePassword(
        mockUser,
        'session-1',
        { currentPassword: 'old', newPassword: 'new-password', logoutOtherSessions: false },
      );

      expect(result.message).toBe('Password changed successfully');
    });
  });
});
