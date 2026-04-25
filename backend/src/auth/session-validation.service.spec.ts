import { Test, TestingModule } from '@nestjs/testing';
import { UnauthorizedException } from '@nestjs/common';
import { SessionValidationService } from './session-validation.service';
import { PrismaService } from '../prisma/prisma.service';

describe('SessionValidationService', () => {
  let service: SessionValidationService;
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

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        SessionValidationService,
        { provide: PrismaService, useValue: mockPrisma },
      ],
    }).compile();

    service = module.get(SessionValidationService);
    prisma = module.get(PrismaService);
    jest.clearAllMocks();
  });

  it('should validate a valid token and return user info', async () => {
    const session = { id: 's1', userId: 'u1', token: 'valid', expiresAt: new Date(Date.now() + 3600000) };
    const user = { id: 'u1', role: 'ADMIN', active: true, requiresPasswordChange: false, deletedAt: null };
    mockPrisma.session.findUnique.mockResolvedValue(session);
    mockPrisma.user.findFirst.mockResolvedValue(user);

    const result = await service.validateToken('valid');
    expect(result.userId).toBe('u1');
    expect(result.userRole).toBe('ADMIN');
    expect(result.sessionId).toBe('s1');
  });

  it('should throw UnauthorizedException for empty token', async () => {
    await expect(service.validateToken('')).rejects.toThrow(UnauthorizedException);
  });

  it('should throw UnauthorizedException for non-existent session', async () => {
    mockPrisma.session.findUnique.mockResolvedValue(null);
    await expect(service.validateToken('invalid')).rejects.toThrow(UnauthorizedException);
  });

  it('should throw UnauthorizedException for expired session', async () => {
    mockPrisma.session.findUnique.mockResolvedValue({
      id: 's1', userId: 'u1', token: 'expired', expiresAt: new Date(Date.now() - 1000),
    });
    mockPrisma.session.delete.mockResolvedValue({});
    await expect(service.validateToken('expired')).rejects.toThrow(UnauthorizedException);
  });

  it('should throw UnauthorizedException for inactive user', async () => {
    mockPrisma.session.findUnique.mockResolvedValue({
      id: 's1', userId: 'u1', token: 'valid', expiresAt: new Date(Date.now() + 3600000),
    });
    mockPrisma.user.findFirst.mockResolvedValue(null);
    mockPrisma.session.delete.mockResolvedValue({});
    await expect(service.validateToken('valid')).rejects.toThrow(UnauthorizedException);
  });
});
