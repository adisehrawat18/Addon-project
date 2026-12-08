import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import multer from 'multer';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const UPLOADS_DIR = path.resolve(__dirname, '../../uploads');

if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

const IMAGE_MIMES = new Map([
  ['image/jpeg', '.jpg'],
  ['image/png', '.png'],
  ['image/webp', '.webp'],
  ['image/gif', '.gif'],
]);

const PARTICIPANT_MIMES = new Map([
  ...IMAGE_MIMES.entries(),
  ['application/pdf', '.pdf'],
  ['text/plain', '.txt'],
  ['application/msword', '.doc'],
  [
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    '.docx',
  ],
]);

function createStorage(subdir = '') {
  const targetDir = subdir ? path.join(UPLOADS_DIR, subdir) : UPLOADS_DIR;
  if (!fs.existsSync(targetDir)) {
    fs.mkdirSync(targetDir, { recursive: true });
  }
  return multer.diskStorage({
    destination(_req, _file, cb) {
      cb(null, targetDir);
    },
    filename(_req, file, cb) {
      const allowedExt =
        PARTICIPANT_MIMES.get(file.mimetype) ||
        path.extname(file.originalname).toLowerCase().replace(/[^a-z0-9.]/g, '') ||
        '';
      cb(null, `${crypto.randomUUID()}${allowedExt}`);
    },
  });
}

export const uploadImage = multer({
  storage: createStorage('images'),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter(_req, file, cb) {
    if (!IMAGE_MIMES.has(file.mimetype)) {
      const err = new Error('Only JPG, PNG, WebP, or GIF images are allowed (max 5 MB).');
      err.statusCode = 400;
      return cb(err);
    }
    cb(null, true);
  },
});

export const uploadParticipantFiles = multer({
  storage: createStorage('participants'),
  limits: { fileSize: 5 * 1024 * 1024, files: 5 },
  fileFilter(_req, file, cb) {
    if (!PARTICIPANT_MIMES.has(file.mimetype)) {
      const err = new Error(
        'Unsupported file type. Allowed: PDF, DOC, DOCX, TXT, JPG, PNG, WebP, GIF (max 5 MB).'
      );
      err.statusCode = 400;
      return cb(err);
    }
    cb(null, true);
  },
});
