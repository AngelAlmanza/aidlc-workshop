import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ThrottlerModule } from '@nestjs/throttler';
import { LoggerModule } from 'nestjs-pino';
import { PrismaModule } from './prisma/prisma.module';
import { CommonModule } from './common/common.module';
import { HealthModule } from './health/health.module';
import { envValidationSchema } from './config/env.validation';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      validationSchema: envValidationSchema,
    }),
    LoggerModule.forRoot({
      pinoHttp: {
        transport:
          process.env.NODE_ENV === 'development'
            ? { target: 'pino-pretty', options: { colorize: true } }
            : undefined,
        level: process.env.NODE_ENV === 'production' ? 'info' : 'debug',
      },
    }),
    ThrottlerModule.forRoot([
      {
        name: 'general',
        ttl: 60000,
        limit: parseInt(process.env.RATE_LIMIT_GENERAL ?? '100', 10),
      },
      {
        name: 'auth',
        ttl: 60000,
        limit: parseInt(process.env.RATE_LIMIT_AUTH ?? '10', 10),
      },
    ]),
    PrismaModule,
    CommonModule,
    HealthModule,
  ],
})
export class AppModule {}
