import { Test, TestingModule } from '@nestjs/testing';
import { FileStorageController } from './file-storage.controller';
import { FileStorageService } from './file-storage.service';
import { StreamableFile } from '@nestjs/common';
import { Readable } from 'stream';

describe('FileStorageController', () => {
  let controller: FileStorageController;

  const mockService = {
    upload: jest.fn(),
    getFileStream: jest.fn(),
    deleteFile: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [FileStorageController],
      providers: [{ provide: FileStorageService, useValue: mockService }],
    }).compile();

    controller = module.get<FileStorageController>(FileStorageController);
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('uploadFile', () => {
    it('should call service.upload and return wrapped response', async () => {
      const mockFile = { id: 'f1', filename: 'test.pdf' };
      mockService.upload.mockResolvedValue(mockFile);

      const result = await controller.uploadFile(
        { originalname: 'test.pdf' } as any,
        'idea1',
        { id: 'user1' } as any,
      );
      expect(result.data).toEqual(mockFile);
      expect(result.message).toBe('File uploaded successfully');
    });
  });

  describe('getFile', () => {
    it('should return StreamableFile with correct headers', async () => {
      const mockStream = new Readable({ read() { this.push(null); } });
      const mockFileRecord = { mimeType: 'application/pdf', filename: 'test.pdf', sizeBytes: 1024 };
      mockService.getFileStream.mockResolvedValue({ stream: mockStream, file: mockFileRecord });

      const mockRes = { set: jest.fn() } as any;
      const result = await controller.getFile('f1', { id: 'user1' } as any, mockRes);

      expect(result).toBeInstanceOf(StreamableFile);
      expect(mockRes.set).toHaveBeenCalledWith({
        'Content-Type': 'application/pdf',
        'Content-Disposition': 'attachment; filename="test.pdf"',
        'Content-Length': '1024',
      });
    });
  });

  describe('deleteFile', () => {
    it('should call service.deleteFile and return success', async () => {
      mockService.deleteFile.mockResolvedValue(undefined);
      const result = await controller.deleteFile('f1', { id: 'user1' } as any);
      expect(result.message).toBe('File deleted successfully');
    });
  });
});
