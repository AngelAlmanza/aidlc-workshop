import { Test, TestingModule } from '@nestjs/testing';
import { ConfigService } from '@nestjs/config';
import { UnauthorizedException, BadRequestException } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { AuthService } from './auth.service';
import { PrismaService } from '../prisma/prisma.service';

describe('AuthService', () => {
  let service: AuthService;
  let prisma: PrismaService;

  const mockPrisma = {
    user: {
      findFirst: jest.fn(),
      findUniqueOrThrow: jest.fn(),
      update: jest.fn(),
    },
    session: {
      create: jest.fn(),
      delete: jest.fn(),
      deleteMany: jest.fn(),
      findUnique: jest.fn(),
    },
    loginAttempt: {
      create: jest.fn(),
      findFirst: jest.fn(),
      count: jest.fn(),
    },
  };

  const mockConfig = {
    get: jest.fn((key: string, defaultValue?: unknown) => {
      const config: Record<string, unknown> = {
        MAX_LOGIN_ATTEMPTS: 5,
        SESSION_EXPIRY_HOURS: 8,
        BCRYPT_SALT_ROUNDS: 10,
        DEFAULT_USER_PASSWORD: 'ChangeMe123!',
      };
      return config[key] ?? defaultValue;
    }),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: PrismaService, useValue: mockPrisma },
        { provide: ConfigService, useValue: mockConfig },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
    prisma = module.get<PrismaService>(PrismaService);
    jest.clearAllMocks();
  });

  describe('isAccountLocked', () => {
    it('should return false when no login attempts exist', async () => {
      mockPrisma.loginAttempt.findFirst.mockResolvedValue(null);
      mockPrisma.loginAttempt.count.mockResolvedValue(0);

      const result = await service.isAccountLocked('test@example.com');
      expect(result).toBe(false);
    });

    it('should return true when 5 consecutive failures exist', async () => {
      mockPrisma.loginAttempt.findFirst.mockResolvedValue(null);
      mockPrisma.loginAttempt.count.mockResolvedValue(5);

      const result = await service.isAccountLocked('test@example.com');
      expect(result).toBe(true);
    });

    it('should count failures after last success only', async () => {
      const lastSuccess = { createdAt: new Date('2026-04-24T10:00:00Z') };
      mockPrisma.loginAttempt.findFirst.mockResolvedValue(lastSuccess);
      mockPrisma.loginAttempt.count.mockResolvedValue(2);

      const result = await service.isAccountLocked('test@example.com');
      expect(result).toBe(false);
      expect(mockPrisma.loginAttempt.count).toHaveBeenCalledWith({
        where: {
          email: 'test@example.com',
          success: false,
          createdAt: { gt: lastSuccess.createdAt },
        },
      });
    });
  });

  describe('validateCredentials', () => {
    it('should throw UnauthorizedException when account is locked', async () => {
      mockPrisma.loginAttempt.findFirst.mockResolvedValue(null);
      mockPrisma.loginAttempt.count.mockResolvedValue(5);
      mockPrisma.loginAttempt.create.mockResolvedValue({});

      await expect(
        service.validateCredentials('locked@example.com', 'password'),
      ).rejects.toThrow(UnauthorizedException);
    });

    it('should throw UnauthorizedException when user not found', async () => {
      mockPrisma.loginAttempt.findFirst.mockResolvedValue(null);
      mockPrisma.loginAttempt.count.mockResolvedValue(0);
      mockPrisma.user.findFirst.mockResolvedValue(null);
      mockPrisma.loginAttempt.create.mockResolvedValue({});

      await expect(
        service.validateCredentials('unknown@example.com', 'password'),
      ).rejects.toThrow(UnauthorizedException);
    });

    it('should throw UnauthorizedException when user is inactive', async () => {
      mockPrisma.loginAttempt.findFirst.mockResolvedValue(null);
      mockPrisma.loginAttempt.count.mockResolvedValue(0);
      mockPrisma.user.findFirst.mockResolvedValue({
        id: '1',
        email: 'inactive@example.com',
        active: false,
        passwordHash: 'hash',
      });
      mockPrisma.loginAttempt.create.mockResolvedValue({});

      await expect(
        service.validateCredentials('inactive@example.com', 'password'),
      ).rejects.toThrow(UnauthorizedException);
    });

    it('should create session on successful login', async () => {
      const hashedPassword = await bcrypt.hash('correct-password', 10);
      const mockUser = {
        id: 'user-1',
        email: 'user@example.com',
        name: 'Test User',
        role: 'EMPLOYEE',
        active: true,
        requiresPasswordChange: false,
        passwordHash: hashedPassword,
        createdAt: new Date(),
      };

      mockPrisma.loginAttempt.findFirst.mockResolvedValue(null);
      mockPrisma.loginAttempt.count.mockResolvedValue(0);
      mockPrisma.user.findFirst.mockResolvedValue(mockUser);
      mockPrisma.loginAttempt.create.mockResolvedValue({});
      mockPrisma.session.create.mockResolvedValue({
        id: 'session-1',
        token: 'mock-token',
        expiresAt: new Date(Date.now() + 8 * 60 * 60 * 1000),
      });

      const result = await service.validateCredentials(
        'user@example.com',
        'correct-password',
      );

      expect(result.token).toBeDefined();
      expect(result.user.email).toBe('user@example.com');
      expect(result.requiresPasswordChange).toBe(false);
    });
  });

  describe('changePassword', () => {
    it('should throw when current password is incorrect (regular change)', async () => {
      const hashedPassword = await bcrypt.hash('old-password', 10);
      mockPrisma.user.findUniqueOrThrow.mockResolvedValue({
        id: 'user-1',
        passwordHash: hashedPassword,
      });

      await expect(
        service.changePassword('user-1', 'wrong-password', 'new-password', false, 'session-1', false),
      ).rejects.toThrow(BadRequestException);
    });

    it('should skip current password check on first login', async () => {
      const hashedPassword = await bcrypt.hash('ChangeMe123!', 10);
      mockPrisma.user.findUniqueOrThrow.mockResolvedValue({
        id: 'user-1',
        passwordHash: hashedPassword,
      });
      mockPrisma.user.update.mockResolvedValue({});

      await expect(
        service.changePassword('user-1', undefined, 'new-secure-password', false, 'session-1', true),
      ).resolves.not.toThrow();
    });

    it('should throw when new password is same as current', async () => {
      const hashedPassword = await bcrypt.hash('same-password', 10);
      mockPrisma.user.findUniqueOrThrow.mockResolvedValue({
        id: 'user-1',
        passwordHash: hashedPassword,
      });

      await expect(
        service.changePassword('user-1', 'same-password', 'same-password', false, 'session-1', false),
      ).rejects.toThrow(BadRequestException);
    });
  });

  describe('invalidateAllUserSessions', () => {
    it('should delete all sessions for a user', async () => {
      mockPrisma.session.deleteMany.mockResolvedValue({ count: 3 });

      await service.invalidateAllUserSessions('user-1');

      expect(mockPrisma.session.deleteMany).toHaveBeenCalledWith({
        where: { userId: 'user-1' },
      });
    });
  });

  describe('invalidateAllUserSessionsExcept', () => {
    it('should delete all sessions except current', async () => {
      mockPrisma.session.deleteMany.mockResolvedValue({ count: 2 });

      await service.invalidateAllUserSessionsExcept('user-1', 'keep-session');

      expect(mockPrisma.session.deleteMany).toHaveBeenCalledWith({
        where: { userId: 'user-1', id: { not: 'keep-session' } },
      });
    });
  });

  describe('trackLoginAttempt', () => {
    it('should create a login attempt record', async () => {
      mockPrisma.loginAttempt.create.mockResolvedValue({});

      await service.trackLoginAttempt('test@example.com', true, '127.0.0.1');

      expect(mockPrisma.loginAttempt.create).toHaveBeenCalledWith({
        data: { email: 'test@example.com', success: true, ipAddress: '127.0.0.1' },
      });
    });
  });
});
