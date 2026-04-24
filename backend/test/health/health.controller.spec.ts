import { HealthController } from '../../src/health/health.controller';
import { HealthService, HealthStatus } from '../../src/health/health.service';

describe('HealthController', () => {
  let controller: HealthController;
  let mockHealthService: Partial<HealthService>;

  beforeEach(() => {
    mockHealthService = {
      check: jest.fn(),
    };
    controller = new HealthController(mockHealthService as HealthService);
  });

  it('should return health status', async () => {
    const mockStatus: HealthStatus = {
      status: 'ok',
      checks: {
        database: { status: 'up', duration: 5 },
      },
      timestamp: new Date().toISOString(),
    };

    (mockHealthService.check as jest.Mock).mockResolvedValue(mockStatus);

    const result = await controller.check();

    expect(result).toEqual(mockStatus);
    expect(mockHealthService.check).toHaveBeenCalled();
  });
});
