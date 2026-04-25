import { Injectable, Logger } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';
import { Role } from '@prisma/client';
import { DashboardService } from './dashboard.service';
import { DashboardGateway } from './dashboard.gateway';

@Injectable()
export class DashboardEventHandler {
  private readonly logger = new Logger(DashboardEventHandler.name);

  constructor(
    private readonly dashboardService: DashboardService,
    private readonly dashboardGateway: DashboardGateway,
  ) {}

  @OnEvent('evaluation.created')
  async handleEvaluationCreated(payload: {
    campaignId: string;
    ideaId: string;
  }) {
    try {
      const { campaignId } = payload;

      // Re-query for fresh data with different role perspectives
      const adminData = await this.dashboardService.getCampaignDashboard(
        campaignId,
        Role.ADMIN,
      );
      const employeeData = await this.dashboardService.getCampaignDashboard(
        campaignId,
        Role.EMPLOYEE,
      );

      const adminLeaderboard = await this.dashboardService.getLeaderboard(
        campaignId,
        'composite',
        Role.ADMIN,
      );

      // For employees during EVALUATION phase, leaderboard is not available
      let employeeLeaderboard: any[] = [];
      try {
        employeeLeaderboard = await this.dashboardService.getLeaderboard(
          campaignId,
          'composite',
          Role.EMPLOYEE,
        );
      } catch {
        // Expected: employees can't access leaderboard during EVALUATION
        employeeLeaderboard = [];
      }

      this.dashboardGateway.broadcastDashboardUpdate(
        campaignId,
        adminData,
        employeeData,
      );
      this.dashboardGateway.broadcastLeaderboardUpdate(
        campaignId,
        adminLeaderboard,
        employeeLeaderboard,
      );

      this.logger.log({
        event: 'DASHBOARD_BROADCAST',
        campaignId,
        ideaId: payload.ideaId,
      });
    } catch (error) {
      this.logger.error({
        event: 'DASHBOARD_BROADCAST_ERROR',
        campaignId: payload.campaignId,
        error: error.message,
      });
    }
  }
}
