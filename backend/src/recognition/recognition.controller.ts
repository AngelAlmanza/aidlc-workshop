import { Controller, Get, Param, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { AuthGuard } from '../auth/guards/auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { RecognitionService } from './recognition.service';

@ApiTags('Recognition')
@ApiBearerAuth('session-token')
@Controller('recognition')
@UseGuards(AuthGuard, RolesGuard)
export class RecognitionController {
  constructor(private readonly recognitionService: RecognitionService) {}

  @Get()
  @Roles()
  @ApiOperation({ summary: 'Get recognition wall (all campaigns)' })
  @ApiResponse({ status: 200, description: 'Recognition wall returned' })
  async getRecognitionWall() {
    const data = await this.recognitionService.getRecognitionWall();
    return {
      data,
      message: 'Recognition wall retrieved',
      timestamp: new Date().toISOString(),
    };
  }

  @Get('campaign/:campaignId')
  @Roles()
  @ApiOperation({ summary: 'Get recognition for a specific campaign' })
  @ApiResponse({ status: 200, description: 'Campaign recognition returned' })
  async getCampaignRecognition(@Param('campaignId') campaignId: string) {
    const data = await this.recognitionService.getCampaignRecognition(campaignId);
    return {
      data,
      message: 'Campaign recognition retrieved',
      timestamp: new Date().toISOString(),
    };
  }

  @Get(':id/certificate-data')
  @Roles()
  @ApiOperation({ summary: 'Get certificate data for client-side PDF generation' })
  @ApiResponse({ status: 200, description: 'Certificate data returned' })
  @ApiResponse({ status: 404, description: 'Recognition not found' })
  async getCertificateData(@Param('id') id: string) {
    const data = await this.recognitionService.getCertificateData(id);
    return {
      data,
      message: 'Certificate data retrieved',
      timestamp: new Date().toISOString(),
    };
  }
}
