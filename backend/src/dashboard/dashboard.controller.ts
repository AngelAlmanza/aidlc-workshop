import { Controller, Get, Param, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { User } from '@prisma/client';
import { AuthGuard } from '../auth/guards/auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { DashboardService } from './dashboard.service';
import { LeaderboardFilterDto } from './dto/leaderboard-filter.dto';

@ApiTags('Dashboard')
@ApiBearerAuth('session-token')
@Controller('dashboard')
@UseGuards(AuthGuard, RolesGuard)
export class DashboardController {
  constructor(private readonly dashboardService: DashboardService) {}

  @Get('campaign/:campaignId')
  @Roles()
  @ApiOperation({ summary: 'Get campaign dashboard with aggregated scores' })
  @ApiResponse({ status: 200, description: 'Dashboard data returned' })
  @ApiResponse({ status: 400, description: 'Campaign phase not eligible' })
  async getCampaignDashboard(
    @Param('campaignId') campaignId: string,
    @CurrentUser() user: User,
  ) {
    const data = await this.dashboardService.getCampaignDashboard(
      campaignId,
      user.role,
    );
    return {
      data,
      message: 'Dashboard retrieved',
      timestamp: new Date().toISOString(),
    };
  }

  @Get('leaderboard/:campaignId')
  @Roles()
  @ApiOperation({ summary: 'Get leaderboard ranked by score' })
  @ApiResponse({ status: 200, description: 'Leaderboard returned' })
  @ApiResponse({ status: 400, description: 'Leaderboard not available' })
  async getLeaderboard(
    @Param('campaignId') campaignId: string,
    @Query() filter: LeaderboardFilterDto,
    @CurrentUser() user: User,
  ) {
    const data = await this.dashboardService.getLeaderboard(
      campaignId,
      filter.sortBy || 'composite',
      user.role,
    );
    return {
      data,
      message: 'Leaderboard retrieved',
      timestamp: new Date().toISOString(),
    };
  }
}

/**
 * WebSocket Events Documentation (Swagger tag)
 *
 * ## WebSocket Connection
 * Namespace: `/dashboard`
 * Auth: Bearer token in query param `?token=<bearer_token>`
 *
 * ## Client Events (emit)
 * - `joinCampaign` → { campaignId: string }
 *
 * ## Server Events (listen)
 * - `dashboardUpdate` → DashboardData payload
 * - `leaderboardUpdate` → LeaderboardEntry[] payload
 * - `error` → { message: string }
 *
 * ## Rooms
 * - `campaign:{campaignId}:admin` — Admin users
 * - `campaign:{campaignId}:panel` — Panel members
 * - `campaign:{campaignId}:employee` — Employees
 */
