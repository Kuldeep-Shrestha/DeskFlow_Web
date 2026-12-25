import fs from "node:fs/promises";
import path from "node:path";
import { AVATARS_DIR } from "../config/paths.js";

const ALLOWED_IMAGE_EXTENSIONS = new Set([".png", ".jpg", ".jpeg", ".webp", ".gif"]);

export function getSafeImageExtension(originalname, mimetype) {
  const ext = path.extname(originalname || "").toLowerCase();
  if (ALLOWED_IMAGE_EXTENSIONS.has(ext)) {
    return ext === ".jpeg" ? ".jpg" : ext;
  }
  if (mimetype === "image/png") return ".png";
  if (mimetype === "image/webp") return ".webp";
  if (mimetype === "image/gif") return ".gif";
  return ".jpg";
}

export function toPublicAvatarUrl(filename) {
  return `/uploads/avatars/${path.basename(filename)}`;
}

export function resolveAvatarPathFromUrl(avatarUrl) {
  if (typeof avatarUrl !== "string" || !avatarUrl.startsWith("/uploads/avatars/")) {
    return null;
  }
  const filename = path.basename(avatarUrl);
  if (!filename || filename === "." || filename === "..") {
    return null;
  }
  const fullPath = path.resolve(AVATARS_DIR, filename);
  if (!fullPath.startsWith(path.resolve(AVATARS_DIR) + path.sep)) {
    return null;
  }
  return fullPath;
}

export async function safeDeleteFile(filePath) {
  if (!filePath) return;
  try {
    await fs.unlink(filePath);
  } catch (err) {
    if (err?.code !== "ENOENT") {
      console.warn("Could not delete file:", filePath, err.message);
    }
  }
}
