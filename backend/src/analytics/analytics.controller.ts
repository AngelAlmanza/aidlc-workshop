import {
  Controller, Get, Param, Res, StreamableFile, UseGuards,
} from '@nestjs/common';
import { ApiOperation, ApiProduces, ApiResponse, ApiTags } from '@nestjs/swagger';
import { Role } from '@prisma/client';
import { Response } from 'express';
import { AuthGuard } from '../auth/guards/auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { AnalyticsService } from './analytics.service';

@ApiTags('Analytics')
@Controller('analytics')
@UseGuards(AuthGuard, RolesGuard)
export class AnalyticsController {
  constructor(private readonly analyticsService: AnalyticsService) {}

  @Get('campaign/:campaignId')
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Get campaign analytics (Admin only)' })
  @ApiResponse({ status: 200, description: 'Analytics data returned' })
  @ApiResponse({ status: 400, description: 'Campaign phase not eligible' })
  async getCampaignAnalytics(@Param('campaignId') campaignId: string) {
    const data = await this.analyticsService.getCampaignAnalytics(campaignId);
    return {
      data,
      message: 'Analytics retrieved',
      timestamp: new Date().toISOString(),
    };
  }

  @Get('campaign/:campaignId/export')
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Export campaign analytics as CSV (Admin only)' })
  @ApiProduces('text/csv')
  @ApiResponse({ status: 200, description: 'CSV file downloaded' })
  @ApiResponse({ status: 400, description: 'Export only for closed campaigns' })
  async exportCsv(
    @Param('campaignId') campaignId: string,
    @Res({ passthrough: true }) res: Response,
  ): Promise<StreamableFile> {
    const campaign = await this.analyticsService.getCampaignAnalytics(campaignId);
    const buffer = await this.analyticsService.generateCsvExport(campaignId);

    const slug = this.analyticsService.getCampaignSlug(campaign.campaignName);
    const date = new Date().toISOString().split('T')[0];
    const filename = `${slug}-analytics-${date}.csv`;

    res.set({
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': `attachment; filename="${filename}"`,
    });

    return new StreamableFile(buffer);
  }
}
