import { Body, Controller, Get, Param, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { Role, User } from '@prisma/client';
import { AuthGuard } from '../auth/guards/auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { EvaluationsService } from './evaluations.service';
import { CreateEvaluationDto } from './dto/create-evaluation.dto';

@ApiTags('Evaluations')
@ApiBearerAuth('session-token')
@Controller('evaluations')
@UseGuards(AuthGuard, RolesGuard)
export class EvaluationsController {
  constructor(private readonly evaluationsService: EvaluationsService) {}

  @Post()
  @Roles(Role.PANEL_MEMBER)
  @ApiOperation({ summary: 'Submit an evaluation for an idea (Panel Member only)' })
  @ApiResponse({ status: 201, description: 'Evaluation submitted' })
  @ApiResponse({ status: 400, description: 'Invalid idea or campaign phase' })
  @ApiResponse({ status: 403, description: 'Cannot evaluate own idea' })
  @ApiResponse({ status: 409, description: 'Already evaluated this idea' })
  async submitEvaluation(
    @Body() dto: CreateEvaluationDto,
    @CurrentUser() user: User,
  ) {
    const evaluation = await this.evaluationsService.create(dto, user.id);
    return {
      data: evaluation,
      message: 'Evaluation submitted successfully',
      timestamp: new Date().toISOString(),
    };
  }

  @Get('idea/:ideaId')
  @Roles()
  @ApiOperation({ summary: 'Get aggregated scores for an idea (role-based visibility)' })
  @ApiResponse({ status: 200, description: 'Aggregated scores returned' })
  async getIdeaEvaluations(
    @Param('ideaId') ideaId: string,
    @CurrentUser() user: User,
  ) {
    const summary = await this.evaluationsService.getAggregatedScores(
      ideaId,
      user.id,
      user.role,
    );
    return {
      data: summary,
      message: 'Evaluation summary retrieved',
      timestamp: new Date().toISOString(),
    };
  }

  @Get('idea/:ideaId/breakdown')
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Get per-evaluator breakdown for an idea (Admin only)' })
  @ApiResponse({ status: 200, description: 'Evaluator breakdown returned' })
  async getEvaluatorBreakdown(@Param('ideaId') ideaId: string) {
    const breakdown = await this.evaluationsService.getEvaluatorBreakdown(ideaId);
    return {
      data: breakdown,
      message: 'Evaluator breakdown retrieved',
      timestamp: new Date().toISOString(),
    };
  }
}
