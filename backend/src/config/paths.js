import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const BACKEND_ROOT = path.resolve(__dirname, "../..");
export const UPLOADS_DIR = path.join(BACKEND_ROOT, "uploads");
export const AVATARS_DIR = path.join(UPLOADS_DIR, "avatars");
export const DOCUMENTS_DIR = path.join(UPLOADS_DIR, "documents");

export function ensureUploadDirs() {
  fs.mkdirSync(AVATARS_DIR, { recursive: true });
  fs.mkdirSync(DOCUMENTS_DIR, { recursive: true });
}
