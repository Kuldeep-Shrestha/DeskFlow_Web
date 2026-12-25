import crypto from "node:crypto";
import multer from "multer";
import {
  AVATARS_DIR,
  DOCUMENTS_DIR,
  ensureUploadDirs,
} from "../config/paths.js";
import { AppError } from "../utils/AppError.js";
import {
  getSafeDocumentExtension,
  getSafeImageExtension,
} from "../utils/files.js";

const MAX_AVATAR_BYTES = 2 * 1024 * 1024;
const MAX_DOCUMENT_BYTES = 5 * 1024 * 1024;

const ALLOWED_IMAGE_MIME_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
]);

const ALLOWED_DOCUMENT_MIME_TYPES = new Set([
  ...ALLOWED_IMAGE_MIME_TYPES,
  "application/pdf",
]);

ensureUploadDirs();

function createDiskStorage(targetDir, prefix, extResolver) {
  return multer.diskStorage({
    destination(req, file, cb) {
      ensureUploadDirs();
      cb(null, targetDir);
    },
    filename(req, file, cb) {
      const ext = extResolver(file.originalname, file.mimetype);
      const unique = `${Date.now()}-${crypto.randomUUID().slice(0, 8)}`;
      cb(null, `${prefix}-${req.userId || "user"}-${unique}${ext}`);
    },
  });
}

function createMimeFilter(allowedTypes, errorMessage) {
  return (req, file, cb) => {
    if (!allowedTypes.has(file.mimetype)) {
      cb(new AppError(errorMessage, 400));
      return;
    }
    cb(null, true);
  };
}

export const uploadAvatar = multer({
  storage: createDiskStorage(AVATARS_DIR, "avatar", getSafeImageExtension),
  limits: { fileSize: MAX_AVATAR_BYTES },
  fileFilter: createMimeFilter(
    ALLOWED_IMAGE_MIME_TYPES,
    "Unsupported image format. Use PNG, JPG, WebP, or GIF."
  ),
}).single("avatar");

export const uploadDocument = multer({
  storage: createDiskStorage(DOCUMENTS_DIR, "doc", getSafeDocumentExtension),
  limits: { fileSize: MAX_DOCUMENT_BYTES },
  fileFilter: createMimeFilter(
    ALLOWED_DOCUMENT_MIME_TYPES,
    "Unsupported file format. Use PNG, JPG, WebP, GIF, or PDF."
  ),
}).single("attachment");
