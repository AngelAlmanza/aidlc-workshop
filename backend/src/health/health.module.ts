import { Module } from '@nestjs/common';
import { HealthController } from './health.controller';
import { HEALTH_INDICATORS, HealthService } from './health.service';
import { DatabaseHealthIndicator } from './indicators/database-health.indicator';

@Module({
  controllers: [HealthController],
  providers: [
    DatabaseHealthIndicator,
    {
      provide: HEALTH_INDICATORS,
      useFactory: (
        dbIndicator: DatabaseHealthIndicator,
      ) => [dbIndicator],
      inject: [DatabaseHealthIndicator],
    },
    HealthService,
  ],
})
export class HealthModule {}
