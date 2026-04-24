import {
  Injectable,
  Logger,
  OnModuleDestroy,
  OnModuleInit,
} from '@nestjs/common';
import { PrismaClient } from '@prisma/client';

@Injectable()
export class PrismaService
  extends PrismaClient
  implements OnModuleInit, OnModuleDestroy
{
  private readonly logger = new Logger(PrismaService.name);
  private static readonly MAX_RETRIES = 5;
  private static readonly BASE_DELAY_MS = 1000;

  constructor() {
    super({
      log:
        process.env.NODE_ENV === 'development'
          ? ['query', 'info', 'warn', 'error']
          : ['warn', 'error'],
    });
  }

  async onModuleInit(): Promise<void> {
    await this.connectWithRetry();
  }

  async onModuleDestroy(): Promise<void> {
    this.logger.log('Disconnecting from database...');
    await this.$disconnect();
    this.logger.log('Database disconnected.');
  }

  private async connectWithRetry(): Promise<void> {
    for (let attempt = 1; attempt <= PrismaService.MAX_RETRIES; attempt++) {
      try {
        await this.$connect();
        this.logger.log('Database connected successfully.');
        return;
      } catch (error) {
        const delay =
          PrismaService.BASE_DELAY_MS * Math.pow(2, attempt - 1);
        this.logger.warn(
          `Database connection attempt ${attempt}/${PrismaService.MAX_RETRIES} failed. Retrying in ${delay}ms...`,
        );

        if (attempt === PrismaService.MAX_RETRIES) {
          this.logger.error(
            'All database connection attempts failed. Exiting.',
            error instanceof Error ? error.stack : undefined,
          );
          process.exit(1);
        }

        await this.sleep(delay);
      }
    }
  }

  private sleep(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }
}
