import {
  Injectable,
  BadRequestException,
  NotFoundException,
  ForbiddenException,
  Logger,
  OnModuleInit,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../prisma/prisma.service';
import { IdeaStatus } from '@prisma/client';
import * as fs from 'fs';
import * as fsp from 'fs/promises';
import * as path from 'path';
import * as crypto from 'crypto';
import { sanitizeFilename } from './file-storage.config';

@Injectable()
export class FileStorageService implements OnModuleInit {
  private readonly logger = new Logger(FileStorageService.name);
  private readonly uploadDir: string;
  private readonly maxFilesPerIdea: number;

  constructor(
    private readonly prisma: PrismaService,
    private readonly config: ConfigService,
  ) {
    this.uploadDir = this.config.get<string>('UPLOAD_DIR', './uploads');
    this.maxFilesPerIdea = this.config.get<number>('MAX_FILES_PER_IDEA', 10);
  }

  onModuleInit() {
    this.ensureUploadDir();
  }

  ensureUploadDir() {
    if (!fs.existsSync(this.uploadDir)) {
      fs.mkdirSync(this.uploadDir, { recursive: true });
      this.logger.log(`Created upload directory: ${this.uploadDir}`);
    }
  }

  async upload(file: Express.Multer.File, ideaId: string, userId: string) {
    try {
      const idea = await this.prisma.idea.findUnique({ where: { id: ideaId } });
      if (!idea) {
        throw new NotFoundException('Idea not found');
      }
      if (idea.submitterId !== userId) {
        throw new ForbiddenException('You can only upload files to your own ideas');
      }
      if (idea.status !== IdeaStatus.DRAFT) {
        throw new BadRequestException('Files can only be attached to draft ideas');
      }

      const fileCount = await this.prisma.file.count({ where: { ideaId } });
      if (fileCount >= this.maxFilesPerIdea) {
        throw new BadRequestException(`Maximum ${this.maxFilesPerIdea} files per idea`);
      }

      const ideaDir = path.join(this.uploadDir, ideaId);
      if (!fs.existsSync(ideaDir)) {
        fs.mkdirSync(ideaDir, { recursive: true });
      }

      const uuid = crypto.randomUUID();
      const sanitized = sanitizeFilename(file.originalname);
      const finalFilename = `${uuid}-${sanitized}`;
      const finalPath = path.join(ideaDir, finalFilename);
      const relativePath = path.join(ideaId, finalFilename);

      try {
        await fsp.rename(file.path, finalPath);
      } catch {
        await fsp.copyFile(file.path, finalPath);
        await fsp.unlink(file.path).catch(() => {});
      }

      const fileRecord = await this.prisma.file.create({
        data: {
          ideaId,
          filename: file.originalname,
          mimeType: file.mimetype,
          sizeBytes: file.size,
          s3Key: relativePath,
        },
      });

      this.logger.log({
        event: 'FILE_UPLOADED',
        fileId: fileRecord.id,
        ideaId,
        filename: file.originalname,
        mimeType: file.mimetype,
        sizeBytes: file.size,
      });

      return fileRecord;
    } catch (error) {
      if (file?.path && fs.existsSync(file.path)) {
        await fsp.unlink(file.path).catch(() => {});
      }
      throw error;
    }
  }

  async getFileStream(fileId: string, userId: string) {
    const fileRecord = await this.prisma.file.findUnique({
      where: { id: fileId },
      include: { idea: { select: { submitterId: true, status: true } } },
    });

    if (!fileRecord) {
      throw new NotFoundException('File not found');
    }

    if (
      fileRecord.idea.status === IdeaStatus.DRAFT &&
      fileRecord.idea.submitterId !== userId
    ) {
      throw new ForbiddenException('Access denied');
    }

    const fullPath = path.join(this.uploadDir, fileRecord.s3Key);

    if (!fs.existsSync(fullPath)) {
      this.logger.warn({
        event: 'FILE_DISK_MISSING',
        fileId: fileRecord.id,
        s3Key: fileRecord.s3Key,
      });
      throw new NotFoundException('File not found');
    }

    const stream = fs.createReadStream(fullPath);
    return { stream, file: fileRecord };
  }

  async deleteFile(fileId: string, userId: string) {
    const fileRecord = await this.prisma.file.findUnique({
      where: { id: fileId },
      include: { idea: { select: { submitterId: true, status: true } } },
    });

    if (!fileRecord) {
      throw new NotFoundException('File not found');
    }

    if (fileRecord.idea.submitterId !== userId) {
      throw new ForbiddenException('Access denied');
    }

    if (fileRecord.idea.status !== IdeaStatus.DRAFT) {
      throw new BadRequestException('Cannot remove files from submitted ideas');
    }

    const fullPath = path.join(this.uploadDir, fileRecord.s3Key);

    try {
      await fsp.unlink(fullPath);
    } catch {
      this.logger.warn({
        event: 'FILE_DISK_MISSING',
        fileId: fileRecord.id,
        s3Key: fileRecord.s3Key,
      });
    }

    await this.prisma.file.delete({ where: { id: fileId } });

    this.logger.log({
      event: 'FILE_DELETED',
      fileId: fileRecord.id,
      ideaId: fileRecord.ideaId,
      deletedBy: userId,
    });
  }
}
