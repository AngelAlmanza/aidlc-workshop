import {
  Controller,
  Post,
  Get,
  Delete,
  Param,
  Body,
  UseGuards,
  UseInterceptors,
  UploadedFile,
  StreamableFile,
  Res,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiBearerAuth,
  ApiConsumes,
  ApiBody,
  ApiResponse,
} from '@nestjs/swagger';
import { FileInterceptor } from '@nestjs/platform-express';
import { ThrottlerGuard } from '@nestjs/throttler';
import { AuthGuard } from '../auth/guards/auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { Role, User } from '@prisma/client';
import { Response } from 'express';
import { FileStorageService } from './file-storage.service';

@ApiTags('Files')
@ApiBearerAuth('session-token')
@Controller('files')
@UseGuards(ThrottlerGuard, AuthGuard, RolesGuard)
export class FileStorageController {
  constructor(private readonly fileStorageService: FileStorageService) {}

  @Post('upload')
  @Roles(Role.EMPLOYEE)
  @UseInterceptors(FileInterceptor('file'))
  @ApiOperation({ summary: 'Upload a file to a draft idea (Employee only)' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        file: { type: 'string', format: 'binary', description: 'File to upload' },
        ideaId: { type: 'string', description: 'ID of the draft idea' },
      },
      required: ['file', 'ideaId'],
    },
  })
  @ApiResponse({ status: 201, description: 'File uploaded successfully' })
  @ApiResponse({ status: 400, description: 'Invalid file type, size, or idea status' })
  @ApiResponse({ status: 413, description: 'File too large' })
  async uploadFile(
    @UploadedFile() file: Express.Multer.File,
    @Body('ideaId') ideaId: string,
    @CurrentUser() user: User,
  ) {
    const fileRecord = await this.fileStorageService.upload(file, ideaId, user.id);
    return {
      data: fileRecord,
      message: 'File uploaded successfully',
      timestamp: new Date().toISOString(),
    };
  }

  @Get(':id')
  @Roles()
  @ApiOperation({ summary: 'Download a file (draft files: owner only)' })
  async getFile(
    @Param('id') id: string,
    @CurrentUser() user: User,
    @Res({ passthrough: true }) res: Response,
  ): Promise<StreamableFile> {
    const { stream, file } = await this.fileStorageService.getFileStream(id, user.id);
    res.set({
      'Content-Type': file.mimeType,
      'Content-Disposition': `attachment; filename="${file.filename}"`,
      'Content-Length': file.sizeBytes.toString(),
    });
    return new StreamableFile(stream);
  }

  @Delete(':id')
  @Roles(Role.EMPLOYEE)
  @ApiOperation({ summary: 'Delete a file from a draft idea (Employee, owner only)' })
  async deleteFile(@Param('id') id: string, @CurrentUser() user: User) {
    await this.fileStorageService.deleteFile(id, user.id);
    return {
      data: null,
      message: 'File deleted successfully',
      timestamp: new Date().toISOString(),
    };
  }
}
