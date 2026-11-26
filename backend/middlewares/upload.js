import multer from 'multer';
import path from 'path';
import fs from 'fs';

const uploadDirectory = path.resolve('uploads');
fs.mkdirSync(uploadDirectory, { recursive: true });

const storage = multer.diskStorage({
  destination: (_req, _file, callback) => callback(null, uploadDirectory),
  filename: (_req, file, callback) => {
    const safeName = file.originalname.replace(/[^a-zA-Z0-9._-]/g, '_');
    callback(null, `${Date.now()}-${safeName}`);
  },
});

const fileFilter = (_req, file, callback) => {
  const allowed = /jpeg|jpg|png|gif|webp|pdf|doc|docx/;
  const extension = path.extname(file.originalname).toLowerCase().replace('.', '');
  if (allowed.test(file.mimetype) && allowed.test(extension)) callback(null, true);
  else callback(new Error('Format file harus JPG, PNG, GIF, WEBP, PDF, DOC, atau DOCX'));
};

export const uploadReportFiles = multer({
  storage,
  fileFilter,
  limits: { fileSize: 10 * 1024 * 1024 },
}).array('files', 5);
