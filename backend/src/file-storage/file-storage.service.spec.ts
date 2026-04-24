import { Test, TestingModule } from '@nestjs/testing';
import { FileStorageService } from './file-storage.service';
import { PrismaService } from '../prisma/prisma.service';
import { ConfigService } from '@nestjs/config';
import { BadRequestException, NotFoundException, ForbiddenException } from '@nestjs/common';
import { IdeaStatus } from '@prisma/client';
import { sanitizeFilename } from './file-storage.config';

describe('FileStorageService', () => {
  let service: FileStorageService;

  const mockPrisma = {
    idea: { findUnique: jest.fn() },
    file: { create: jest.fn(), findUnique: jest.fn(), delete: jest.fn(), count: jest.fn() },
  };

  const mockConfig = {
    get: jest.fn((key: string, defaultVal: any) => {
      const map = { UPLOAD_DIR: '/tmp/test-uploads', MAX_FILES_PER_IDEA: 10 };
      return map[key] ?? defaultVal;
    }),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        FileStorageService,
        { provide: PrismaService, useValue: mockPrisma },
        { provide: ConfigService, useValue: mockConfig },
      ],
    }).compile();

    service = module.get<FileStorageService>(FileStorageService);
    jest.clearAllMocks();
  });

  describe('upload', () => {
    const mockFile = {
      originalname: 'test.pdf',
      mimetype: 'application/pdf',
      size: 1024,
      path: '/tmp/uuid-test.pdf',
    } as Express.Multer.File;

    it('should throw NotFoundException when idea not found', async () => {
      mockPrisma.idea.findUnique.mockResolvedValue(null);
      await expect(service.upload(mockFile, 'idea1', 'user1')).rejects.toThrow(NotFoundException);
    });

    it('should throw ForbiddenException when not owner', async () => {
      mockPrisma.idea.findUnique.mockResolvedValue({
        id: 'idea1', submitterId: 'other', status: IdeaStatus.DRAFT,
      });
      await expect(service.upload(mockFile, 'idea1', 'user1')).rejects.toThrow(ForbiddenException);
    });

    it('should throw BadRequestException when idea is submitted', async () => {
      mockPrisma.idea.findUnique.mockResolvedValue({
        id: 'idea1', submitterId: 'user1', status: IdeaStatus.SUBMITTED,
      });
      await expect(service.upload(mockFile, 'idea1', 'user1')).rejects.toThrow(BadRequestException);
    });

    it('should throw when max files exceeded', async () => {
      mockPrisma.idea.findUnique.mockResolvedValue({
        id: 'idea1', submitterId: 'user1', status: IdeaStatus.DRAFT,
      });
      mockPrisma.file.count.mockResolvedValue(10);
      await expect(service.upload(mockFile, 'idea1', 'user1')).rejects.toThrow(BadRequestException);
    });
  });

  describe('getFileStream', () => {
    it('should throw NotFoundException when file not found', async () => {
      mockPrisma.file.findUnique.mockResolvedValue(null);
      await expect(service.getFileStream('f1', 'user1')).rejects.toThrow(NotFoundException);
    });

    it('should throw ForbiddenException for non-owner draft file', async () => {
      mockPrisma.file.findUnique.mockResolvedValue({
        id: 'f1',
        idea: { submitterId: 'other', status: IdeaStatus.DRAFT },
        s3Key: 'idea1/file.pdf',
      });
      await expect(service.getFileStream('f1', 'user1')).rejects.toThrow(ForbiddenException);
    });
  });

  describe('deleteFile', () => {
    it('should throw ForbiddenException when not owner', async () => {
      mockPrisma.file.findUnique.mockResolvedValue({
        id: 'f1',
        idea: { submitterId: 'other', status: IdeaStatus.DRAFT },
      });
      await expect(service.deleteFile('f1', 'user1')).rejects.toThrow(ForbiddenException);
    });

    it('should throw BadRequestException for submitted idea files', async () => {
      mockPrisma.file.findUnique.mockResolvedValue({
        id: 'f1',
        idea: { submitterId: 'user1', status: IdeaStatus.SUBMITTED },
      });
      await expect(service.deleteFile('f1', 'user1')).rejects.toThrow(BadRequestException);
    });
  });
});

describe('sanitizeFilename', () => {
  it('should strip path traversal sequences', () => {
    expect(sanitizeFilename('../../../etc/passwd')).toBe('etc_passwd');
  });

  it('should strip null bytes', () => {
    expect(sanitizeFilename('file\x00.pdf')).toBe('file.pdf');
  });

  it('should replace dangerous characters', () => {
    expect(sanitizeFilename('file<name>:test?.pdf')).toBe('file_name__test_.pdf');
  });

  it('should handle leading dots', () => {
    expect(sanitizeFilename('...hidden')).toBe('hidden');
  });

  it('should truncate to 255 chars', () => {
    const longName = 'a'.repeat(300) + '.pdf';
    expect(sanitizeFilename(longName).length).toBeLessThanOrEqual(255);
  });

  it('should return unnamed-file for empty result', () => {
    expect(sanitizeFilename('...')).toBe('unnamed-file');
  });
});
