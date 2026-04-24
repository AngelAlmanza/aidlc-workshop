import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  Put,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { ThrottlerGuard } from '@nestjs/throttler';
import { Role, User } from '@prisma/client';
import { CategoriesService } from './categories.service';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';
import { AuthGuard } from '../auth/guards/auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';

@ApiTags('Categories')
@ApiBearerAuth('session-token')
@Controller('categories')
@UseGuards(ThrottlerGuard, AuthGuard, RolesGuard)
export class CategoriesController {
  constructor(private readonly categoriesService: CategoriesService) {}

  @Get()
  @Roles()
  @ApiOperation({ summary: 'List categories (active only for non-admins)' })
  async listCategories(@CurrentUser() user: User) {
    const categories = await this.categoriesService.findAll(user.role);
    return { data: categories, message: 'Categories retrieved' };
  }

  @Post()
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Create category (Admin only)' })
  async createCategory(
    @Body() dto: CreateCategoryDto,
    @CurrentUser() admin: User,
  ) {
    const category = await this.categoriesService.create(dto, admin.id);
    return { data: category, message: 'Category created successfully' };
  }

  @Put(':id')
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Update category (Admin only)' })
  async updateCategory(
    @Param('id') id: string,
    @Body() dto: UpdateCategoryDto,
    @CurrentUser() admin: User,
  ) {
    const category = await this.categoriesService.update(id, dto, admin.id);
    return { data: category, message: 'Category updated successfully' };
  }

  @Patch(':id/deactivate')
  @Roles(Role.ADMIN)
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Deactivate category (Admin only)' })
  async deactivateCategory(
    @Param('id') id: string,
    @CurrentUser() admin: User,
  ) {
    await this.categoriesService.deactivate(id, admin.id);
    return { data: null, message: 'Category deactivated successfully' };
  }
}
