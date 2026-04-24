import { Inject, Injectable } from '@nestjs/common';
import {
  HealthCheckResult,
  HealthIndicator,
} from './interfaces/health-indicator.interface';

export interface HealthStatus {
  status: 'ok' | 'degraded';
  checks: Record<string, HealthCheckResult>;
  timestamp: string;
}

export const HEALTH_INDICATORS = 'HEALTH_INDICATORS';

@Injectable()
export class HealthService {
  constructor(
    @Inject(HEALTH_INDICATORS)
    private readonly indicators: HealthIndicator[],
  ) {}

  async check(): Promise<HealthStatus> {
    const checks: Record<string, HealthCheckResult> = {};
    let allUp = true;

    for (const indicator of this.indicators) {
      const result = await indicator.check();
      checks[indicator.name] = result;
      if (result.status === 'down') {
        allUp = false;
      }
    }

    return {
      status: allUp ? 'ok' : 'degraded',
      checks,
      timestamp: new Date().toISOString(),
    };
  }
}
