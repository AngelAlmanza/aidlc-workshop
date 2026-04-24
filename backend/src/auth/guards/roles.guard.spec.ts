import { ExecutionContext, ForbiddenException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { RolesGuard } from './roles.guard';
import { Role } from '@prisma/client';

describe('RolesGuard', () => {
  let guard: RolesGuard;
  const mockReflector = { getAllAndOverride: jest.fn() };

  const createMockContext = (user?: { role: Role }): ExecutionContext => {
    const request = { user };
    return {
      switchToHttp: () => ({ getRequest: () => request }),
      getHandler: () => jest.fn(),
      getClass: () => jest.fn(),
    } as unknown as ExecutionContext;
  };

  beforeEach(() => {
    guard = new RolesGuard(mockReflector as unknown as Reflector);
    jest.clearAllMocks();
  });

  it('should allow when no roles metadata is set', () => {
    mockReflector.getAllAndOverride.mockReturnValue(undefined);
    const context = createMockContext({ role: Role.EMPLOYEE });

    expect(guard.canActivate(context)).toBe(true);
  });

  it('should allow when empty roles array is set', () => {
    mockReflector.getAllAndOverride.mockReturnValue([]);
    const context = createMockContext({ role: Role.EMPLOYEE });

    expect(guard.canActivate(context)).toBe(true);
  });

  it('should allow when user role matches required role', () => {
    mockReflector.getAllAndOverride.mockReturnValue([Role.ADMIN]);
    const context = createMockContext({ role: Role.ADMIN });

    expect(guard.canActivate(context)).toBe(true);
  });

  it('should allow when user role is in multiple required roles', () => {
    mockReflector.getAllAndOverride.mockReturnValue([Role.ADMIN, Role.PANEL_MEMBER]);
    const context = createMockContext({ role: Role.PANEL_MEMBER });

    expect(guard.canActivate(context)).toBe(true);
  });

  it('should throw ForbiddenException when role does not match', () => {
    mockReflector.getAllAndOverride.mockReturnValue([Role.ADMIN]);
    const context = createMockContext({ role: Role.EMPLOYEE });

    expect(() => guard.canActivate(context)).toThrow(ForbiddenException);
  });

  it('should throw ForbiddenException when no user on request', () => {
    mockReflector.getAllAndOverride.mockReturnValue([Role.ADMIN]);
    const context = createMockContext(undefined);

    expect(() => guard.canActivate(context)).toThrow(ForbiddenException);
  });
});
