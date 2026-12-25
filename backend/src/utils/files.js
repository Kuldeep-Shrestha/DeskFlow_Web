import fs from "node:fs/promises";
import path from "node:path";
import { AVATARS_DIR, DOCUMENTS_DIR } from "../config/paths.js";

const ALLOWED_IMAGE_EXTENSIONS = new Set([
  ".png",
  ".jpg",
  ".jpeg",
  ".webp",
  ".gif",
]);
const ALLOWED_DOCUMENT_EXTENSIONS = new Set([
  ...ALLOWED_IMAGE_EXTENSIONS,
  ".pdf",
]);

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

export function getSafeDocumentExtension(originalname, mimetype) {
  const ext = path.extname(originalname || "").toLowerCase();
  if (ALLOWED_DOCUMENT_EXTENSIONS.has(ext)) {
    return ext === ".jpeg" ? ".jpg" : ext;
  }
  if (mimetype === "application/pdf") return ".pdf";
  return getSafeImageExtension(originalname, mimetype);
}

export function toPublicAvatarUrl(filename) {
  return `/uploads/avatars/${path.basename(filename)}`;
}

export function toPublicDocumentUrl(filename) {
  return `/uploads/documents/${path.basename(filename)}`;
}

function resolveUploadPath(url, prefix, baseDir) {
  if (typeof url !== "string" || !url.startsWith(prefix)) {
    return null;
  }
  const filename = path.basename(url);
  if (!filename || filename === "." || filename === "..") {
    return null;
  }
  const resolvedBase = path.resolve(baseDir);
  const fullPath = path.resolve(resolvedBase, filename);
  if (!fullPath.startsWith(resolvedBase + path.sep)) {
    return null;
  }
  return fullPath;
}

export function resolveAvatarPathFromUrl(avatarUrl) {
  return resolveUploadPath(avatarUrl, "/uploads/avatars/", AVATARS_DIR);
}

export function resolveDocumentPathFromUrl(documentUrl) {
  return resolveUploadPath(documentUrl, "/uploads/documents/", DOCUMENTS_DIR);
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
