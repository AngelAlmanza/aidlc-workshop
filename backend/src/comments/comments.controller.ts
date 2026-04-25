import {
  Body, Controller, Delete, Get, HttpCode, HttpStatus,
  Param, Post, UseGuards,
} from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { Role, User } from '@prisma/client';
import { AuthGuard } from '../auth/guards/auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { CommentsService } from './comments.service';
import { CreateCommentDto } from './dto/create-comment.dto';

@ApiTags('Comments')
@Controller('comments')
@UseGuards(AuthGuard, RolesGuard)
export class CommentsController {
  constructor(private readonly commentsService: CommentsService) {}

  @Post()
  @Roles()
  @ApiOperation({ summary: 'Create a comment on a submitted idea' })
  @ApiResponse({ status: 201, description: 'Comment created' })
  @ApiResponse({ status: 400, description: 'Empty content or idea not submitted' })
  async createComment(
    @Body() dto: CreateCommentDto,
    @CurrentUser() user: User,
  ) {
    const comment = await this.commentsService.create(dto, user.id);
    return {
      data: comment,
      message: 'Comment created successfully',
      timestamp: new Date().toISOString(),
    };
  }

  @Get('idea/:ideaId')
  @Roles()
  @ApiOperation({ summary: 'List comments for an idea (oldest first)' })
  @ApiResponse({ status: 200, description: 'Comments returned' })
  async listComments(@Param('ideaId') ideaId: string) {
    const comments = await this.commentsService.findByIdea(ideaId);
    return {
      data: comments,
      message: 'Comments retrieved',
      timestamp: new Date().toISOString(),
    };
  }

  @Delete(':id')
  @Roles(Role.ADMIN)
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete a comment (Admin moderation)' })
  @ApiResponse({ status: 204, description: 'Comment deleted' })
  @ApiResponse({ status: 404, description: 'Comment not found' })
  async deleteComment(
    @Param('id') id: string,
    @CurrentUser() admin: User,
  ) {
    await this.commentsService.delete(id, admin.id);
  }
}
