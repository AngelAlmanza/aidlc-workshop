import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import {
  HealthCheckResult,
  HealthIndicator,
} from '../interfaces/health-indicator.interface';

@Injectable()
export class DatabaseHealthIndicator implements HealthIndicator {
  readonly name = 'database';

  constructor(private readonly prisma: PrismaService) {}

  async check(): Promise<HealthCheckResult> {
    const start = Date.now();
    try {
      await this.prisma.$queryRaw`SELECT 1`;
      return {
        status: 'up',
        duration: Date.now() - start,
      };
    } catch {
      return {
        status: 'down',
        duration: Date.now() - start,
      };
    }
  }
}
