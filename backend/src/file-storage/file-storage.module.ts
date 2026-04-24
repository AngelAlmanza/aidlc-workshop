import { Module } from '@nestjs/common';
import { MulterModule } from '@nestjs/platform-express';
import { ConfigService } from '@nestjs/config';
import { FileStorageController } from './file-storage.controller';
import { FileStorageService } from './file-storage.service';
import { AuthModule } from '../auth/auth.module';
import { multerDiskStorageConfig, multerFileFilter } from './file-storage.config';

@Module({
  imports: [
    AuthModule,
    MulterModule.registerAsync({
      useFactory: (config: ConfigService) => ({
        storage: multerDiskStorageConfig,
        fileFilter: multerFileFilter,
        limits: {
          fileSize:
            config.get<number>('MAX_FILE_SIZE_MB', 10) * 1024 * 1024,
        },
      }),
      inject: [ConfigService],
    }),
  ],
  controllers: [FileStorageController],
  providers: [FileStorageService],
  exports: [FileStorageService],
})
export class FileStorageModule {}
