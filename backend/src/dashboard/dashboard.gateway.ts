import {
  WebSocketGateway,
  WebSocketServer,
  OnGatewayConnection,
  OnGatewayDisconnect,
  SubscribeMessage,
} from '@nestjs/websockets';
import { Logger } from '@nestjs/common';
import { Server, Socket } from 'socket.io';
import { Role } from '@prisma/client';
import { SessionValidationService } from '../auth/session-validation.service';

@WebSocketGateway({
  namespace: '/dashboard',
  cors: {
    origin: process.env.WS_CORS_ORIGIN || 'http://localhost:3001',
    credentials: true,
  },
})
export class DashboardGateway
  implements OnGatewayConnection, OnGatewayDisconnect
{
  @WebSocketServer()
  server: Server;

  private readonly logger = new Logger(DashboardGateway.name);

  constructor(
    private readonly sessionValidation: SessionValidationService,
  ) {}

  async handleConnection(client: Socket) {
    try {
      const token =
        (client.handshake.query.token as string) || '';
      const result = await this.sessionValidation.validateToken(token);
      client.data = {
        userId: result.userId,
        userRole: result.userRole,
      };
      this.logger.log({
        event: 'WS_CONNECTED',
        userId: result.userId,
        userRole: result.userRole,
      });
    } catch {
      client.emit('error', { message: 'Authentication failed' });
      client.disconnect(true);
    }
  }

  handleDisconnect(client: Socket) {
    this.logger.log({
      event: 'WS_DISCONNECTED',
      userId: client.data?.userId,
    });
  }

  @SubscribeMessage('joinCampaign')
  handleJoinCampaign(client: Socket, payload: { campaignId: string }) {
    const { campaignId } = payload;
    const role = client.data?.userRole as Role;

    const roomSuffix = this.getRoomSuffix(role);
    const room = `campaign:${campaignId}:${roomSuffix}`;
    client.join(room);

    this.logger.log({
      event: 'WS_ROOM_JOINED',
      userId: client.data?.userId,
      campaignId,
      room,
    });
  }

  broadcastDashboardUpdate(campaignId: string, fullData: any, employeeData: any) {
    this.server
      .to(`campaign:${campaignId}:admin`)
      .emit('dashboardUpdate', fullData);
    this.server
      .to(`campaign:${campaignId}:panel`)
      .emit('dashboardUpdate', fullData);
    this.server
      .to(`campaign:${campaignId}:employee`)
      .emit('dashboardUpdate', employeeData);
  }

  broadcastLeaderboardUpdate(campaignId: string, fullData: any, employeeData: any) {
    this.server
      .to(`campaign:${campaignId}:admin`)
      .emit('leaderboardUpdate', fullData);
    this.server
      .to(`campaign:${campaignId}:panel`)
      .emit('leaderboardUpdate', fullData);
    this.server
      .to(`campaign:${campaignId}:employee`)
      .emit('leaderboardUpdate', employeeData);
  }

  private getRoomSuffix(role: Role): string {
    switch (role) {
      case Role.ADMIN: return 'admin';
      case Role.PANEL_MEMBER: return 'panel';
      default: return 'employee';
    }
  }
}
