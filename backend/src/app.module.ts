import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ScheduleModule } from '@nestjs/schedule';
import { ThrottlerModule } from '@nestjs/throttler';
import { EventEmitterModule } from '@nestjs/event-emitter';
import { LoggerModule } from 'nestjs-pino';
import { PrismaModule } from './prisma/prisma.module';
import { CommonModule } from './common/common.module';
import { HealthModule } from './health/health.module';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { CategoriesModule } from './categories/categories.module';
import { CampaignsModule } from './campaigns/campaigns.module';
import { IdeasModule } from './ideas/ideas.module';
import { FileStorageModule } from './file-storage/file-storage.module';
import { EvaluationsModule } from './evaluations/evaluations.module';
import { CommentsModule } from './comments/comments.module';
import { DashboardModule } from './dashboard/dashboard.module';
import { AnalyticsModule } from './analytics/analytics.module';
import { RecognitionModule } from './recognition/recognition.module';
import { NotificationsModule } from './notifications/notifications.module';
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
    ScheduleModule.forRoot(),
    EventEmitterModule.forRoot(),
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
    AuthModule,
    UsersModule,
    CategoriesModule,
    CampaignsModule,
    IdeasModule,
    FileStorageModule,
    EvaluationsModule,
    CommentsModule,
    DashboardModule,
    AnalyticsModule,
    RecognitionModule,
    NotificationsModule,
  ],
})
export class AppModule {}
