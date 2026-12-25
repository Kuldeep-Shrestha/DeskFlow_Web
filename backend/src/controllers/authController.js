import bcrypt from "bcryptjs";
import { AppError } from "../utils/AppError.js";
import { validateRegister, validateLogin } from "../utils/validator.js";
import {
  signToken,
  COOKIE_NAME,
  getCookieOptions,
  clearCookieOptions,
} from "../utils/token.js";
import {
  createUser,
  findByEmail,
  findById,
  findByIdWithPassword,
  updateUserPassword,
  updateUserProfile,
} from "../models/userModel.js";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function register(req, res) {
  const error = validateRegister(req.body);
  if (error) {
    throw new AppError(error, 400);
  }
  const name = req.body.name.trim();
  const email = req.body.email.trim().toLowerCase();
  const existing = await findByEmail(email);
  if (existing) {
    throw new AppError("Email already registered", 409);
  }
  const passwordHash = await bcrypt.hash(req.body.password, 10);
  const user = await createUser(name, email, passwordHash);
  res.status(201).json({ message: "Registered successfully", user });
}

export async function login(req, res) {
  const error = validateLogin(req.body);
  if (error) {
    throw new AppError(error, 400);
  }
  const email = req.body.email.trim().toLowerCase();
  const user = await findByEmail(email);
  const passwordMatches = user
    ? await bcrypt.compare(req.body.password, user.password_hash)
    : false;
  if (!user || !passwordMatches) {
    throw new AppError("Invalid email or password", 401);
  }
  const remember = Boolean(req.body?.remember);
  const token = signToken(user.id, remember);
  res.cookie(COOKIE_NAME, token, getCookieOptions(remember));
  res.json({
    message: "Logged in successfully",
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      avatar_url: user.avatar_url ?? null,
    },
  });
}

export async function me(req, res) {
  const user = await findById(req.userId);
  if (!user) {
    throw new AppError("User no longer exists", 401);
  }
  res.json({ user });
}

export async function updateProfile(req, res) {
  const { name, email } = req.body ?? {};
  if (typeof name !== "string" || name.trim().length < 2) {
    throw new AppError("Name must be at least 2 characters", 400);
  }
  if (typeof email !== "string" || !EMAIL_REGEX.test(email.trim())) {
    throw new AppError("Email is not valid", 400);
  }

  const cleanName = name.trim();
  const cleanEmail = email.trim().toLowerCase();

  const existing = await findByEmail(cleanEmail);
  if (existing && existing.id !== req.userId) {
    throw new AppError("Email already registered", 409);
  }

  const user = await updateUserProfile(req.userId, cleanName, cleanEmail);
  if (!user) {
    throw new AppError("User not found", 404);
  }

  res.json({ message: "Profile updated successfully", user });
}

export async function changePassword(req, res) {
  const { currentPassword, newPassword } = req.body ?? {};
  if (
    typeof currentPassword !== "string" ||
    !currentPassword ||
    typeof newPassword !== "string"
  ) {
    throw new AppError("Current password and new password are required", 400);
  }
  if (newPassword.length < 8) {
    throw new AppError("New password must be at least 8 characters", 400);
  }
  if (newPassword.length > 72) {
    throw new AppError("New password must be at most 72 characters", 400);
  }

  const user = await findByIdWithPassword(req.userId);
  if (!user) {
    throw new AppError("User not found", 404);
  }

  const matches = await bcrypt.compare(currentPassword, user.password_hash);
  if (!matches) {
    throw new AppError("Current password is incorrect", 401);
  }

  const passwordHash = await bcrypt.hash(newPassword, 10);
  await updateUserPassword(req.userId, passwordHash);

  res.json({ message: "Password updated successfully" });
}

export function logout(req, res) {
  res.clearCookie(COOKIE_NAME, clearCookieOptions);
  res.json({ message: "Logged out successfully" });
}
