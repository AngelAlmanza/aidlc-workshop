import {
  Injectable,
  BadRequestException,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { IdeaStatus } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateCommentDto } from './dto/create-comment.dto';

@Injectable()
export class CommentsService {
  private readonly logger = new Logger(CommentsService.name);

  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateCommentDto, userId: string) {
    const content = dto.content.trim();
    if (!content) {
      throw new BadRequestException('Comment content cannot be empty');
    }

    const idea = await this.prisma.idea.findUnique({
      where: { id: dto.ideaId },
    });
    if (!idea) {
      throw new NotFoundException('Idea not found');
    }
    if (idea.status !== IdeaStatus.SUBMITTED) {
      throw new BadRequestException('Can only comment on submitted ideas');
    }

    const comment = await this.prisma.comment.create({
      data: { ideaId: dto.ideaId, authorId: userId, content },
      include: {
        author: { select: { id: true, name: true, role: true } },
      },
    });

    return {
      id: comment.id,
      ideaId: comment.ideaId,
      author: comment.author,
      content: comment.content,
      createdAt: comment.createdAt.toISOString(),
    };
  }

  async findByIdea(ideaId: string) {
    const idea = await this.prisma.idea.findUnique({ where: { id: ideaId } });
    if (!idea) {
      throw new NotFoundException('Idea not found');
    }

    const comments = await this.prisma.comment.findMany({
      where: { ideaId },
      include: {
        author: { select: { id: true, name: true, role: true } },
      },
      orderBy: { createdAt: 'asc' },
    });

    return comments.map((c) => ({
      id: c.id,
      ideaId: c.ideaId,
      author: c.author,
      content: c.content,
      createdAt: c.createdAt.toISOString(),
    }));
  }

  async delete(commentId: string, adminId: string) {
    const comment = await this.prisma.comment.findUnique({
      where: { id: commentId },
    });
    if (!comment) {
      throw new NotFoundException('Comment not found');
    }

    this.logger.warn({
      event: 'COMMENT_DELETED',
      adminId,
      commentId,
      originalContent: comment.content,
      authorId: comment.authorId,
      ideaId: comment.ideaId,
      timestamp: new Date().toISOString(),
    });

    await this.prisma.comment.delete({ where: { id: commentId } });
  }
}
