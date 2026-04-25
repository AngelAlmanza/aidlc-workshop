import { BadgeType } from '@prisma/client';

export interface RecognitionEmailData {
  recipientEmail: string;
  recipientName: string;
  ideaTitle: string;
  campaignName: string;
  badge: BadgeType;
  rank: number;
}

export interface INotificationsService {
  sendRecognitionEmail(data: RecognitionEmailData): Promise<void>;
  sendBulkRecognitionEmails(campaignId: string): Promise<void>;
}

export const NOTIFICATIONS_SERVICE = 'INotificationsService';
