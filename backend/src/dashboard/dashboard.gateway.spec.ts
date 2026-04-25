import { Test, TestingModule } from '@nestjs/testing';
import { DashboardGateway } from './dashboard.gateway';
import { SessionValidationService } from '../auth/session-validation.service';

describe('DashboardGateway', () => {
  let gateway: DashboardGateway;

  const mockSessionValidation = {
    validateToken: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        DashboardGateway,
        { provide: SessionValidationService, useValue: mockSessionValidation },
      ],
    }).compile();

    gateway = module.get(DashboardGateway);
    jest.clearAllMocks();
  });

  describe('handleConnection', () => {
    it('should authenticate client with valid token', async () => {
      const client = {
        handshake: { query: { token: 'valid-token' } },
        data: {},
        emit: jest.fn(),
        disconnect: jest.fn(),
      } as any;

      mockSessionValidation.validateToken.mockResolvedValue({
        userId: 'u1', userRole: 'ADMIN', sessionId: 's1',
      });

      await gateway.handleConnection(client);
      expect(client.data.userId).toBe('u1');
      expect(client.data.userRole).toBe('ADMIN');
      expect(client.disconnect).not.toHaveBeenCalled();
    });

    it('should disconnect client with invalid token', async () => {
      const client = {
        handshake: { query: { token: 'bad' } },
        data: {},
        emit: jest.fn(),
        disconnect: jest.fn(),
      } as any;

      mockSessionValidation.validateToken.mockRejectedValue(new Error('Unauthorized'));

      await gateway.handleConnection(client);
      expect(client.emit).toHaveBeenCalledWith('error', { message: 'Authentication failed' });
      expect(client.disconnect).toHaveBeenCalledWith(true);
    });
  });

  describe('handleJoinCampaign', () => {
    it('should join role-based room', () => {
      const client = {
        data: { userId: 'u1', userRole: 'PANEL_MEMBER' },
        join: jest.fn(),
      } as any;

      gateway.handleJoinCampaign(client, { campaignId: 'c1' });
      expect(client.join).toHaveBeenCalledWith('campaign:c1:panel');
    });

    it('should join admin room for admin users', () => {
      const client = {
        data: { userId: 'u1', userRole: 'ADMIN' },
        join: jest.fn(),
      } as any;

      gateway.handleJoinCampaign(client, { campaignId: 'c1' });
      expect(client.join).toHaveBeenCalledWith('campaign:c1:admin');
    });

    it('should join employee room for employee users', () => {
      const client = {
        data: { userId: 'u1', userRole: 'EMPLOYEE' },
        join: jest.fn(),
      } as any;

      gateway.handleJoinCampaign(client, { campaignId: 'c1' });
      expect(client.join).toHaveBeenCalledWith('campaign:c1:employee');
    });
  });
});
