import { Controller, Post, Get, Param, Body, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { ThrottlerGuard } from '@nestjs/throttler';
import { AuthGuard } from '../auth/guards/auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { Role, User } from '@prisma/client';
import { CampaignsService } from './campaigns.service';
import { CreateCampaignDto } from './dto/create-campaign.dto';
import { CampaignFilterDto } from './dto/campaign-filter.dto';

@ApiTags('Campaigns')
@ApiBearerAuth('session-token')
@Controller('campaigns')
@UseGuards(ThrottlerGuard, AuthGuard, RolesGuard)
export class CampaignsController {
  constructor(private readonly campaignsService: CampaignsService) {}

  @Post()
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Create a new campaign (Admin only)' })
  async create(
    @Body() dto: CreateCampaignDto,
    @CurrentUser() user: User,
  ) {
    const campaign = await this.campaignsService.create(dto, user.id);
    return { data: campaign, message: 'Campaign created successfully', timestamp: new Date().toISOString() };
  }

  @Get()
  @Roles()
  @ApiOperation({ summary: 'List campaigns (filterable by phase)' })
  async findAll(@Query() filter: CampaignFilterDto) {
    return this.campaignsService.findAll(filter);
  }

  @Get(':id')
  @Roles()
  @ApiOperation({ summary: 'Get campaign detail' })
  async findOne(@Param('id') id: string) {
    const campaign = await this.campaignsService.findById(id);
    return { data: campaign, message: 'Campaign retrieved', timestamp: new Date().toISOString() };
  }
}
