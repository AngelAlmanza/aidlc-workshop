import { Injectable, Logger } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';
import { RecognitionService } from './recognition.service';

@Injectable()
export class RecognitionEventHandler {
  private readonly logger = new Logger(RecognitionEventHandler.name);

  constructor(private readonly recognitionService: RecognitionService) {}

  @OnEvent('campaign.closed')
  async handleCampaignClosed(payload: { campaignId: string }) {
    try {
      await this.recognitionService.identifyAndPersistRecognition(
        payload.campaignId,
      );
    } catch (error) {
      this.logger.error({
        event: 'RECOGNITION_TRIGGER_ERROR',
        campaignId: payload.campaignId,
        error: error.message,
      });
    }
  }
}
