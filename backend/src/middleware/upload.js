import crypto from "node:crypto";
import multer from "multer";
import { AVATARS_DIR, ensureUploadDirs } from "../config/paths.js";
import { AppError } from "../utils/AppError.js";
import { getSafeImageExtension } from "../utils/files.js";

const MAX_AVATAR_BYTES = 2 * 1024 * 1024;
const ALLOWED_MIME_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
]);

ensureUploadDirs();

const avatarStorage = multer.diskStorage({
  destination(req, file, cb) {
    ensureUploadDirs();
    cb(null, AVATARS_DIR);
  },
  filename(req, file, cb) {
    const ext = getSafeImageExtension(file.originalname, file.mimetype);
    const unique = `${Date.now()}-${crypto.randomUUID().slice(0, 8)}`;
    cb(null, `avatar-${req.userId || "user"}-${unique}${ext}`);
  },
});

function imageFileFilter(req, file, cb) {
  if (!ALLOWED_MIME_TYPES.has(file.mimetype)) {
    cb(
      new AppError(
        "Unsupported image format. Use PNG, JPG, WebP, or GIF.",
        400
      )
    );
    return;
  }
  cb(null, true);
}

export const uploadAvatar = multer({
  storage: avatarStorage,
  limits: { fileSize: MAX_AVATAR_BYTES },
  fileFilter: imageFileFilter,
}).single("avatar");
