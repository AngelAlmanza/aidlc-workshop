import { Module } from '@nestjs/common';
import { ConsoleNotificationsService } from './notifications.service';
import { NOTIFICATIONS_SERVICE } from './notifications.interface';

@Module({
  providers: [
    {
      provide: NOTIFICATIONS_SERVICE,
      useClass: ConsoleNotificationsService,
    },
  ],
  exports: [NOTIFICATIONS_SERVICE],
})
export class NotificationsModule {}
