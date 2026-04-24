import {
  ConflictException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { Category, Role } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';

@Injectable()
export class CategoriesService {
  private readonly logger = new Logger(CategoriesService.name);

  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateCategoryDto, adminId: string): Promise<Category> {
    // Case-insensitive uniqueness check
    const existing = await this.prisma.category.findFirst({
      where: {
        name: { equals: dto.name, mode: 'insensitive' },
        deletedAt: null,
      },
    });
    if (existing) {
      throw new ConflictException('Category name already exists');
    }

    const category = await this.prisma.category.create({
      data: {
        name: dto.name,
        description: dto.description,
        active: true,
        campaignId: null,
      },
    });

    this.logger.log({
      event: 'CATEGORY_CREATED',
      categoryId: category.id,
      name: category.name,
      createdBy: adminId,
    });

    return category;
  }

  async findAll(userRole: Role): Promise<Category[]> {
    const where: Record<string, unknown> = { deletedAt: null };

    // Non-admins only see active categories
    if (userRole !== Role.ADMIN) {
      where.active = true;
    }

    return this.prisma.category.findMany({
      where,
      orderBy: { name: 'asc' },
    });
  }

  async update(
    id: string,
    dto: UpdateCategoryDto,
    adminId: string,
  ): Promise<Category> {
    const category = await this.prisma.category.findFirst({
      where: { id, deletedAt: null },
    });
    if (!category) {
      throw new NotFoundException('Category not found');
    }

    // Case-insensitive uniqueness check excluding self
    const existing = await this.prisma.category.findFirst({
      where: {
        name: { equals: dto.name, mode: 'insensitive' },
        id: { not: id },
        deletedAt: null,
      },
    });
    if (existing) {
      throw new ConflictException('Category name already exists');
    }

    return this.prisma.category.update({
      where: { id },
      data: {
        name: dto.name,
        description: dto.description,
      },
    });
  }

  async deactivate(id: string, adminId: string): Promise<void> {
    const category = await this.prisma.category.findFirst({
      where: { id, deletedAt: null },
    });
    if (!category) {
      throw new NotFoundException('Category not found');
    }

    await this.prisma.category.update({
      where: { id },
      data: { active: false },
    });

    this.logger.log({
      event: 'CATEGORY_DEACTIVATED',
      categoryId: id,
      deactivatedBy: adminId,
    });
  }
}
