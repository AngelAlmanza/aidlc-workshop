import {
  Controller,
  Post,
  Get,
  Put,
  Param,
  Body,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { ThrottlerGuard } from '@nestjs/throttler';
import { AuthGuard } from '../auth/guards/auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { Role, User } from '@prisma/client';
import { IdeasService } from './ideas.service';
import { CreateIdeaDto } from './dto/create-idea.dto';
import { DraftIdeaDto } from './dto/draft-idea.dto';
import { UpdateDraftDto } from './dto/update-draft.dto';
import { IdeaFilterDto } from './dto/idea-filter.dto';

@ApiTags('Ideas')
@ApiBearerAuth('session-token')
@Controller('ideas')
@UseGuards(ThrottlerGuard, AuthGuard, RolesGuard)
export class IdeasController {
  constructor(private readonly ideasService: IdeasService) {}

  @Post()
  @Roles(Role.EMPLOYEE)
  @ApiOperation({ summary: 'Submit an idea directly (Employee only)' })
  async create(@Body() dto: CreateIdeaDto, @CurrentUser() user: User) {
    const idea = await this.ideasService.create(dto, user.id);
    return { data: idea, message: 'Idea submitted successfully', timestamp: new Date().toISOString() };
  }

  @Post('draft')
  @Roles(Role.EMPLOYEE)
  @ApiOperation({ summary: 'Save idea as draft (Employee only)' })
  async saveDraft(@Body() dto: DraftIdeaDto, @CurrentUser() user: User) {
    const idea = await this.ideasService.saveDraft(dto, user.id);
    return { data: idea, message: 'Draft saved successfully', timestamp: new Date().toISOString() };
  }

  @Get('my')
  @Roles(Role.EMPLOYEE)
  @ApiOperation({ summary: 'List my ideas — drafts and submitted (Employee only)' })
  async findMyIdeas(@CurrentUser() user: User) {
    const ideas = await this.ideasService.findByUser(user.id);
    return { data: ideas, message: 'Ideas retrieved', timestamp: new Date().toISOString() };
  }

  @Get()
  @Roles()
  @ApiOperation({ summary: 'List submitted ideas (paginated, filterable)' })
  async findAll(@Query() filter: IdeaFilterDto) {
    return this.ideasService.findAll(filter);
  }

  @Get(':id')
  @Roles()
  @ApiOperation({ summary: 'Get idea detail (drafts: owner only)' })
  async findOne(@Param('id') id: string, @CurrentUser() user: User) {
    const idea = await this.ideasService.findById(id, user.id);
    return { data: idea, message: 'Idea retrieved', timestamp: new Date().toISOString() };
  }

  @Put(':id/draft')
  @Roles(Role.EMPLOYEE)
  @ApiOperation({ summary: 'Update a draft idea (Employee, owner only)' })
  async updateDraft(
    @Param('id') id: string,
    @Body() dto: UpdateDraftDto,
    @CurrentUser() user: User,
  ) {
    const idea = await this.ideasService.updateDraft(id, dto, user.id);
    return { data: idea, message: 'Draft updated successfully', timestamp: new Date().toISOString() };
  }

  @Post(':id/submit')
  @Roles(Role.EMPLOYEE)
  @ApiOperation({ summary: 'Submit a draft idea (Employee, owner only)' })
  async submitDraft(@Param('id') id: string, @CurrentUser() user: User) {
    const idea = await this.ideasService.submitDraft(id, user.id);
    return { data: idea, message: 'Idea submitted successfully', timestamp: new Date().toISOString() };
  }
}
