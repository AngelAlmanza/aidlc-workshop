import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { ThrottlerGuard } from '@nestjs/throttler';
import { Role, User } from '@prisma/client';
import { UsersService } from './users.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UserFilterDto } from './dto/user-filter.dto';
import { ChangeRoleDto } from './dto/change-role.dto';
import { AuthGuard } from '../auth/guards/auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';

@ApiTags('Users')
@ApiBearerAuth('session-token')
@Controller('users')
@UseGuards(ThrottlerGuard, AuthGuard, RolesGuard)
@Roles(Role.ADMIN)
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Post()
  @ApiOperation({ summary: 'Register a new user (Admin only)' })
  async registerUser(
    @Body() dto: CreateUserDto,
    @CurrentUser() admin: User,
  ) {
    const user = await this.usersService.create(dto, admin.id);
    return { data: user, message: 'User registered successfully' };
  }

  @Get()
  @ApiOperation({ summary: 'List users with filters (Admin only)' })
  async listUsers(@Query() filter: UserFilterDto) {
    return this.usersService.findAll(filter);
  }

  @Get('me')
  @Roles()
  @ApiOperation({ summary: 'Get own profile (any authenticated user)' })
  async getProfile(@CurrentUser() user: User) {
    const profile = await this.usersService.getProfile(user);
    return { data: profile, message: 'Profile retrieved' };
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get user by ID (Admin only)' })
  async getUser(@Param('id') id: string) {
    const user = await this.usersService.findById(id);
    return { data: user, message: 'User retrieved' };
  }

  @Patch(':id/deactivate')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Deactivate user (Admin only)' })
  async deactivateUser(
    @Param('id') id: string,
    @CurrentUser() admin: User,
  ) {
    await this.usersService.deactivate(id, admin.id);
    return { data: null, message: 'User deactivated successfully' };
  }

  @Patch(':id/activate')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Activate/unlock user (Admin only)' })
  async activateUser(
    @Param('id') id: string,
    @CurrentUser() admin: User,
  ) {
    await this.usersService.activate(id, admin.id);
    return { data: null, message: 'User activated successfully' };
  }

  @Patch(':id/role')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Change user role (Admin only)' })
  async changeUserRole(
    @Param('id') id: string,
    @Body() dto: ChangeRoleDto,
    @CurrentUser() admin: User,
  ) {
    await this.usersService.changeRole(id, dto.role, admin.id);
    return { data: null, message: 'User role changed successfully' };
  }
}
