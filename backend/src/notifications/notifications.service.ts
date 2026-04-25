import { Injectable, Logger } from '@nestjs/common';
import { BadgeType } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import {
  INotificationsService,
  RecognitionEmailData,
} from './notifications.interface';

const BADGE_RANK: Record<BadgeType, number> = {
  [BadgeType.GOLD]: 1,
  [BadgeType.SILVER]: 2,
  [BadgeType.BRONZE]: 3,
};

@Injectable()
export class ConsoleNotificationsService implements INotificationsService {
  private readonly logger = new Logger(ConsoleNotificationsService.name);

  constructor(private readonly prisma: PrismaService) {}

  async sendRecognitionEmail(data: RecognitionEmailData): Promise<void> {
    this.logger.log({
      event: 'EMAIL_MOCK',
      to: data.recipientEmail,
      subject: `Congratulations! Your idea '${data.ideaTitle}' was recognized`,
      badge: data.badge,
      rank: data.rank,
      campaign: data.campaignName,
    });
  }

  async sendBulkRecognitionEmails(campaignId: string): Promise<void> {
    let sent = 0;
    let failed = 0;

    const recognitions = await this.prisma.recognition.findMany({
      where: { campaignId },
      include: {
        user: { select: { email: true, name: true } },
        idea: { select: { title: true } },
        campaign: { select: { name: true } },
      },
    });

    for (const rec of recognitions) {
      try {
        await this.sendRecognitionEmail({
          recipientEmail: rec.user.email,
          recipientName: rec.user.name,
          ideaTitle: rec.idea.title,
          campaignName: rec.campaign.name,
          badge: rec.badge,
          rank: BADGE_RANK[rec.badge],
        });
        sent++;
      } catch (error) {
        failed++;
        this.logger.error({
          event: 'EMAIL_FAILED',
          to: rec.user.email,
          error: error.message,
        });
      }
    }

    this.logger.log({
      event: 'RECOGNITION_EMAILS_SENT',
      campaignId,
      sent,
      failed,
    });
  }
}
