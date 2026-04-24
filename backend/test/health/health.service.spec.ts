import { HealthService } from '../../src/health/health.service';
import { HealthIndicator } from '../../src/health/interfaces/health-indicator.interface';

describe('HealthService', () => {
  it('should return ok when all indicators are up', async () => {
    const mockIndicator: HealthIndicator = {
      name: 'database',
      check: jest.fn().mockResolvedValue({ status: 'up', duration: 5 }),
    };

    const service = new HealthService([mockIndicator]);
    const result = await service.check();

    expect(result.status).toBe('ok');
    expect(result.checks.database.status).toBe('up');
    expect(result.timestamp).toBeDefined();
  });

  it('should return degraded when any indicator is down', async () => {
    const upIndicator: HealthIndicator = {
      name: 'database',
      check: jest.fn().mockResolvedValue({ status: 'up', duration: 5 }),
    };
    const downIndicator: HealthIndicator = {
      name: 'redis',
      check: jest.fn().mockResolvedValue({ status: 'down', duration: 100 }),
    };

    const service = new HealthService([upIndicator, downIndicator]);
    const result = await service.check();

    expect(result.status).toBe('degraded');
    expect(result.checks.database.status).toBe('up');
    expect(result.checks.redis.status).toBe('down');
  });

  it('should handle empty indicators list', async () => {
    const service = new HealthService([]);
    const result = await service.check();

    expect(result.status).toBe('ok');
    expect(Object.keys(result.checks)).toHaveLength(0);
  });
});
