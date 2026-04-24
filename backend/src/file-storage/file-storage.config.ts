import * as path from 'path';
import * as crypto from 'crypto';
import { diskStorage } from 'multer';
import * as os from 'os';
import { BadRequestException } from '@nestjs/common';

export const ALLOWED_MIME_TYPES = [
  'image/png',
  'image/jpeg',
  'image/gif',
  'application/pdf',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
];

export const ALLOWED_EXTENSIONS_DISPLAY =
  'PNG, JPG, GIF, PDF, DOCX, XLSX';

export function sanitizeFilename(filename: string): string {
  let sanitized = path.basename(filename);
  sanitized = sanitized.replace(/[\x00-\x1f]/g, '');
  sanitized = sanitized.replace(/\.\.\//g, '').replace(/\.\.\\/g, '');
  sanitized = sanitized.replace(/^\.+/, '');
  sanitized = sanitized.replace(/[/\\:*?"<>|]/g, '_');
  sanitized = sanitized.trim().substring(0, 255);
  return sanitized || 'unnamed-file';
}

export const multerDiskStorageConfig = diskStorage({
  destination: os.tmpdir(),
  filename: (_req, file, cb) => {
    const uuid = crypto.randomUUID();
    const sanitized = sanitizeFilename(file.originalname);
    cb(null, `${uuid}-${sanitized}`);
  },
});

export const multerFileFilter = (
  _req: any,
  file: Express.Multer.File,
  cb: (error: Error | null, acceptFile: boolean) => void,
) => {
  if (ALLOWED_MIME_TYPES.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(
      new BadRequestException(
        `File type not allowed. Accepted: ${ALLOWED_EXTENSIONS_DISPLAY}`,
      ),
      false,
    );
  }
};
