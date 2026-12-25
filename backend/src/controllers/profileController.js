import { AppError } from "../utils/AppError.js";
import { findById, updateUserAvatar } from "../models/userModel.js";
import {
  resolveAvatarPathFromUrl,
  safeDeleteFile,
  toPublicAvatarUrl,
} from "../utils/files.js";

export async function getProfile(req, res) {
  const user = await findById(req.userId);
  if (!user) {
    throw new AppError("User not found", 404);
  }
  res.json({ user });
}

export async function uploadProfileAvatar(req, res) {
  if (!req.file) {
    throw new AppError("Please select an image file to upload", 400);
  }

  const existing = await findById(req.userId);
  if (!existing) {
    await safeDeleteFile(req.file.path);
    throw new AppError("User not found", 404);
  }

  const nextAvatarUrl = toPublicAvatarUrl(req.file.filename);
  const updatedUser = await updateUserAvatar(req.userId, nextAvatarUrl);

  const previousPath = resolveAvatarPathFromUrl(existing.avatar_url);
  if (previousPath && previousPath !== req.file.path) {
    await safeDeleteFile(previousPath);
  }

  res.json({
    message: "Profile picture updated successfully",
    user: updatedUser,
  });
}

export async function removeProfileAvatar(req, res) {
  const existing = await findById(req.userId);
  if (!existing) {
    throw new AppError("User not found", 404);
  }

  const previousPath = resolveAvatarPathFromUrl(existing.avatar_url);
  const updatedUser = await updateUserAvatar(req.userId, null);
  await safeDeleteFile(previousPath);

  res.json({
    message: "Profile picture removed",
    user: updatedUser,
  });
}
