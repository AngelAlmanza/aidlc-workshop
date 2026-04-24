import { Test, TestingModule } from '@nestjs/testing';
import { BadRequestException, ConflictException, NotFoundException } from '@nestjs/common';
import { Role } from '@prisma/client';
import { UsersService } from './users.service';
import { PrismaService } from '../prisma/prisma.service';
import { AuthService } from '../auth/auth.service';

describe('UsersService', () => {
  let service: UsersService;

  const mockPrisma = {
    user: {
      findUnique: jest.fn(),
      findFirst: jest.fn(),
      findMany: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      count: jest.fn(),
    },
  };

  const mockAuthService = {
    hashDefaultPassword: jest.fn().mockResolvedValue('hashed-default'),
    invalidateAllUserSessions: jest.fn().mockResolvedValue(undefined),
    resetLockout: jest.fn().mockResolvedValue(undefined),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UsersService,
        { provide: PrismaService, useValue: mockPrisma },
        { provide: AuthService, useValue: mockAuthService },
      ],
    }).compile();

    service = module.get<UsersService>(UsersService);
    jest.clearAllMocks();
  });

  describe('create', () => {
    it('should create a user with default hashed password', async () => {
      mockPrisma.user.findUnique.mockResolvedValue(null);
      mockPrisma.user.create.mockResolvedValue({
        id: 'user-1',
        name: 'New User',
        email: 'new@example.com',
        role: Role.EMPLOYEE,
        active: true,
        requiresPasswordChange: true,
        createdAt: new Date(),
      });

      const result = await service.create(
        { name: 'New User', email: 'new@example.com', role: Role.EMPLOYEE },
        'admin-1',
      );

      expect(result.email).toBe('new@example.com');
      expect(result.requiresPasswordChange).toBe(true);
      expect(mockAuthService.hashDefaultPassword).toHaveBeenCalled();
    });

    it('should throw ConflictException when email exists', async () => {
      mockPrisma.user.findUnique.mockResolvedValue({ id: 'existing' });

      await expect(
        service.create(
          { name: 'Dup', email: 'existing@example.com', role: Role.EMPLOYEE },
          'admin-1',
        ),
      ).rejects.toThrow(ConflictException);
    });
  });

  describe('deactivate', () => {
    it('should deactivate user and invalidate sessions', async () => {
      mockPrisma.user.findFirst.mockResolvedValue({ id: 'user-1', active: true });
      mockPrisma.user.update.mockResolvedValue({});

      await service.deactivate('user-1', 'admin-1');

      expect(mockPrisma.user.update).toHaveBeenCalledWith({
        where: { id: 'user-1' },
        data: { active: false },
      });
      expect(mockAuthService.invalidateAllUserSessions).toHaveBeenCalledWith('user-1');
    });

    it('should throw BadRequestException on self-deactivation', async () => {
      await expect(service.deactivate('admin-1', 'admin-1')).rejects.toThrow(
        BadRequestException,
      );
    });

    it('should throw NotFoundException when user not found', async () => {
      mockPrisma.user.findFirst.mockResolvedValue(null);

      await expect(service.deactivate('unknown', 'admin-1')).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('changeRole', () => {
    it('should change role and invalidate sessions', async () => {
      mockPrisma.user.findFirst.mockResolvedValue({
        id: 'user-1',
        role: Role.EMPLOYEE,
      });
      mockPrisma.user.update.mockResolvedValue({});

      await service.changeRole('user-1', Role.PANEL_MEMBER, 'admin-1');

      expect(mockPrisma.user.update).toHaveBeenCalledWith({
        where: { id: 'user-1' },
        data: { role: Role.PANEL_MEMBER },
      });
      expect(mockAuthService.invalidateAllUserSessions).toHaveBeenCalledWith('user-1');
    });

    it('should throw BadRequestException on self-role-change', async () => {
      await expect(
        service.changeRole('admin-1', Role.EMPLOYEE, 'admin-1'),
      ).rejects.toThrow(BadRequestException);
    });

    it('should throw BadRequestException when same role', async () => {
      mockPrisma.user.findFirst.mockResolvedValue({
        id: 'user-1',
        role: Role.ADMIN,
      });

      await expect(
        service.changeRole('user-1', Role.ADMIN, 'admin-2'),
      ).rejects.toThrow(BadRequestException);
    });
  });

  describe('activate', () => {
    it('should activate user and reset lockout', async () => {
      mockPrisma.user.findFirst.mockResolvedValue({
        id: 'user-1',
        email: 'user@example.com',
        active: false,
      });
      mockPrisma.user.update.mockResolvedValue({});

      await service.activate('user-1', 'admin-1');

      expect(mockPrisma.user.update).toHaveBeenCalledWith({
        where: { id: 'user-1' },
        data: { active: true },
      });
      expect(mockAuthService.resetLockout).toHaveBeenCalledWith('user@example.com');
    });
  });

  describe('findAll', () => {
    it('should return paginated users', async () => {
      const mockUsers = [
        { id: '1', name: 'User 1', email: 'u1@example.com', role: Role.EMPLOYEE, active: true, requiresPasswordChange: false, createdAt: new Date() },
      ];
      mockPrisma.user.findMany.mockResolvedValue(mockUsers);
      mockPrisma.user.count.mockResolvedValue(1);

      const result = await service.findAll({ page: 1, limit: 10 });

      expect(result.data).toHaveLength(1);
      expect(result.meta.total).toBe(1);
      expect(result.meta.page).toBe(1);
    });
  });
});
