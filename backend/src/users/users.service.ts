import {
  BadRequestException,
  ConflictException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { Role, User } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { AuthService } from '../auth/auth.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UserFilterDto } from './dto/user-filter.dto';
import { toUserProfile, UserProfile } from '../auth/dto/session-response.dto';
import { PaginatedResponse } from '../common/interfaces';

@Injectable()
export class UsersService {
  private readonly logger = new Logger(UsersService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly authService: AuthService,
  ) {}

  async create(dto: CreateUserDto, adminId: string): Promise<UserProfile> {
    // Check email uniqueness (including soft-deleted)
    const existing = await this.prisma.user.findUnique({
      where: { email: dto.email },
    });
    if (existing) {
      throw new ConflictException('Email already in use');
    }

    const hashedPassword = await this.authService.hashDefaultPassword();

    const user = await this.prisma.user.create({
      data: {
        name: dto.name,
        email: dto.email,
        role: dto.role,
        passwordHash: hashedPassword,
        requiresPasswordChange: true,
        active: true,
      },
    });

    this.logger.log({
      event: 'USER_CREATED',
      userId: user.id,
      email: user.email,
      role: user.role,
      createdBy: adminId,
    });

    return toUserProfile(user);
  }

  async findAll(filter: UserFilterDto): Promise<PaginatedResponse<UserProfile>> {
    const where: Record<string, unknown> = { deletedAt: null };

    if (filter.active !== undefined) {
      where.active = filter.active;
    }
    if (filter.role) {
      where.role = filter.role;
    }
    if (filter.search) {
      where.OR = [
        { name: { contains: filter.search, mode: 'insensitive' } },
        { email: { contains: filter.search, mode: 'insensitive' } },
      ];
    }

    const page = filter.page ?? 1;
    const limit = filter.limit ?? 10;

    const [users, total] = await Promise.all([
      this.prisma.user.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      this.prisma.user.count({ where }),
    ]);

    return {
      data: users.map(toUserProfile),
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findById(id: string): Promise<UserProfile> {
    const user = await this.prisma.user.findFirst({
      where: { id, deletedAt: null },
    });
    if (!user) {
      throw new NotFoundException('User not found');
    }
    return toUserProfile(user);
  }

  async findByEmail(email: string): Promise<User | null> {
    return this.prisma.user.findFirst({
      where: { email, deletedAt: null },
    });
  }

  async deactivate(id: string, adminId: string): Promise<void> {
    if (id === adminId) {
      throw new BadRequestException('Cannot deactivate your own account');
    }

    const user = await this.prisma.user.findFirst({
      where: { id, deletedAt: null },
    });
    if (!user) {
      throw new NotFoundException('User not found');
    }

    await this.prisma.user.update({
      where: { id },
      data: { active: false },
    });

    await this.authService.invalidateAllUserSessions(id);

    this.logger.warn({
      event: 'USER_DEACTIVATED',
      userId: id,
      deactivatedBy: adminId,
    });
  }

  async activate(id: string, adminId: string): Promise<void> {
    const user = await this.prisma.user.findFirst({
      where: { id, deletedAt: null },
    });
    if (!user) {
      throw new NotFoundException('User not found');
    }

    await this.prisma.user.update({
      where: { id },
      data: { active: true },
    });

    // Reset lockout by creating synthetic success
    await this.authService.resetLockout(user.email);

    this.logger.log({
      event: 'USER_ACTIVATED',
      userId: id,
      activatedBy: adminId,
    });
  }

  async changeRole(id: string, newRole: Role, adminId: string): Promise<void> {
    if (id === adminId) {
      throw new BadRequestException('Cannot change your own role');
    }

    const user = await this.prisma.user.findFirst({
      where: { id, deletedAt: null },
    });
    if (!user) {
      throw new NotFoundException('User not found');
    }

    if (user.role === newRole) {
      throw new BadRequestException('User already has this role');
    }

    const oldRole = user.role;

    await this.prisma.user.update({
      where: { id },
      data: { role: newRole },
    });

    await this.authService.invalidateAllUserSessions(id);

    this.logger.warn({
      event: 'USER_ROLE_CHANGED',
      userId: id,
      fromRole: oldRole,
      toRole: newRole,
      changedBy: adminId,
    });
  }

  async getProfile(user: User): Promise<UserProfile> {
    return toUserProfile(user);
  }
}
