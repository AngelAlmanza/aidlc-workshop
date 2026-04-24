import { ExecutionContext, ForbiddenException, UnauthorizedException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { AuthGuard } from './auth.guard';
import { PrismaService } from '../../prisma/prisma.service';

describe('AuthGuard', () => {
  let guard: AuthGuard;
  let reflector: Reflector;
  let prisma: PrismaService;

  const mockPrisma = {
    session: {
      findUnique: jest.fn(),
      delete: jest.fn(),
    },
    user: {
      findFirst: jest.fn(),
    },
  };

  const mockReflector = {
    getAllAndOverride: jest.fn(),
  };

  const createMockContext = (headers: Record<string, string> = {}, url = '/api/test'): ExecutionContext => {
    const request = { headers, url, path: url };
    return {
      switchToHttp: () => ({ getRequest: () => request }),
      getHandler: () => jest.fn(),
      getClass: () => jest.fn(),
    } as unknown as ExecutionContext;
  };

  beforeEach(() => {
    guard = new AuthGuard(
      mockReflector as unknown as Reflector,
      mockPrisma as unknown as PrismaService,
    );
    jest.clearAllMocks();
  });

  it('should allow public routes', async () => {
    mockReflector.getAllAndOverride.mockReturnValue(true);
    const context = createMockContext();

    const result = await guard.canActivate(context);
    expect(result).toBe(true);
  });

  it('should throw UnauthorizedException when no token provided', async () => {
    mockReflector.getAllAndOverride.mockReturnValue(false);
    const context = createMockContext({});

    await expect(guard.canActivate(context)).rejects.toThrow(UnauthorizedException);
  });

  it('should throw UnauthorizedException when token not found in DB', async () => {
    mockReflector.getAllAndOverride.mockReturnValue(false);
    mockPrisma.session.findUnique.mockResolvedValue(null);
    const context = createMockContext({ authorization: 'Bearer invalid-token' });

    await expect(guard.canActivate(context)).rejects.toThrow(UnauthorizedException);
  });

  it('should throw UnauthorizedException when session expired', async () => {
    mockReflector.getAllAndOverride.mockReturnValue(false);
    mockPrisma.session.findUnique.mockResolvedValue({
      id: 'session-1',
      userId: 'user-1',
      expiresAt: new Date(Date.now() - 1000),
    });
    mockPrisma.session.delete.mockResolvedValue({});
    const context = createMockContext({ authorization: 'Bearer expired-token' });

    await expect(guard.canActivate(context)).rejects.toThrow(UnauthorizedException);
  });

  it('should throw ForbiddenException when password change required', async () => {
    mockReflector.getAllAndOverride.mockReturnValue(false);
    mockPrisma.session.findUnique.mockResolvedValue({
      id: 'session-1',
      userId: 'user-1',
      expiresAt: new Date(Date.now() + 60000),
    });
    mockPrisma.user.findFirst.mockResolvedValue({
      id: 'user-1',
      active: true,
      requiresPasswordChange: true,
    });
    const context = createMockContext(
      { authorization: 'Bearer valid-token' },
      '/api/users',
    );

    await expect(guard.canActivate(context)).rejects.toThrow(ForbiddenException);
  });

  it('should allow password change route when password change required', async () => {
    mockReflector.getAllAndOverride.mockReturnValue(false);
    mockPrisma.session.findUnique.mockResolvedValue({
      id: 'session-1',
      userId: 'user-1',
      expiresAt: new Date(Date.now() + 60000),
    });
    mockPrisma.user.findFirst.mockResolvedValue({
      id: 'user-1',
      active: true,
      requiresPasswordChange: true,
    });
    const context = createMockContext(
      { authorization: 'Bearer valid-token' },
      '/api/auth/change-password',
    );

    const result = await guard.canActivate(context);
    expect(result).toBe(true);
  });

  it('should attach user and sessionId to request on success', async () => {
    mockReflector.getAllAndOverride.mockReturnValue(false);
    const mockUser = { id: 'user-1', active: true, requiresPasswordChange: false };
    mockPrisma.session.findUnique.mockResolvedValue({
      id: 'session-1',
      userId: 'user-1',
      expiresAt: new Date(Date.now() + 60000),
    });
    mockPrisma.user.findFirst.mockResolvedValue(mockUser);

    const request: Record<string, unknown> = { headers: { authorization: 'Bearer valid-token' }, url: '/api/test' };
    const context = {
      switchToHttp: () => ({ getRequest: () => request }),
      getHandler: () => jest.fn(),
      getClass: () => jest.fn(),
    } as unknown as ExecutionContext;

    await guard.canActivate(context);

    expect(request.user).toEqual(mockUser);
    expect(request.sessionId).toBe('session-1');
  });
});
