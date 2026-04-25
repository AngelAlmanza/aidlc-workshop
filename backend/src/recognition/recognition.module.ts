import { Module } from '@nestjs/common';
import { RecognitionController } from './recognition.controller';
import { RecognitionService } from './recognition.service';
import { RecognitionEventHandler } from './recognition.event-handler';
import { NotificationsModule } from '../notifications/notifications.module';
import { AuthModule } from '../auth/auth.module';

@Module({
  imports: [AuthModule, NotificationsModule],
  controllers: [RecognitionController],
  providers: [RecognitionService, RecognitionEventHandler],
  exports: [RecognitionService],
})
export class RecognitionModule {}
