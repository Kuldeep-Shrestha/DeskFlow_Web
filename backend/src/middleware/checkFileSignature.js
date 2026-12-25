import fs from "node:fs/promises";
import { AppError } from "../utils/AppError.js";
import { safeDeleteFile } from "../utils/files.js";

function isImageMagicBytes(buf) {
  if (buf.length < 12) return false;

  // JPEG: FF D8 FF
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) {
    return true;
  }

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buf[0] === 0x89 &&
    buf[1] === 0x50 &&
    buf[2] === 0x4e &&
    buf[3] === 0x47 &&
    buf[4] === 0x0d &&
    buf[5] === 0x0a &&
    buf[6] === 0x1a &&
    buf[7] === 0x0a
  ) {
    return true;
  }

  // GIF: GIF87a or GIF89a
  const gifHeader = buf.subarray(0, 6).toString("ascii");
  if (gifHeader === "GIF87a" || gifHeader === "GIF89a") {
    return true;
  }

  // WebP: RIFF....WEBP
  const riff = buf.subarray(0, 4).toString("ascii");
  const webp = buf.subarray(8, 12).toString("ascii");
  if (riff === "RIFF" && webp === "WEBP") {
    return true;
  }

  return false;
}

function isDocumentMagicBytes(buf) {
  if (buf.length >= 5 && buf.subarray(0, 5).toString("ascii") === "%PDF-") {
    return true;
  }
  return isImageMagicBytes(buf);
}

function createSignatureMiddleware(validator, errorMessage) {
  return async function verifySignature(req, res, next) {
    if (!req.file?.path) {
      return next();
    }

    let handle;
    try {
      handle = await fs.open(req.file.path, "r");
      const buffer = Buffer.alloc(12);
      const { bytesRead } = await handle.read(buffer, 0, 12, 0);
      await handle.close();
      handle = null;

      if (!validator(buffer.subarray(0, bytesRead))) {
        await safeDeleteFile(req.file.path);
        return next(new AppError(errorMessage, 400));
      }

      return next();
    } catch (err) {
      if (handle) {
        await handle.close().catch(() => {});
      }
      await safeDeleteFile(req.file.path);
      return next(err);
    }
  };
}

export const checkImageSignature = createSignatureMiddleware(
  isImageMagicBytes,
  "Invalid image file. Only PNG, JPG, WebP, or GIF images are allowed."
);

export const checkDocumentSignature = createSignatureMiddleware(
  isDocumentMagicBytes,
  "Invalid file. Only PNG, JPG, WebP, GIF images or PDF documents are allowed."
);
