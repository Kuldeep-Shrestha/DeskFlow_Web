import bcrypt from "bcryptjs";
import { AppError } from "../utils/AppError.js";
import { validateRegister } from "../utils/validator.js";
import {
  createUser,
  deleteUserById,
  findByEmail,
  findById,
  getAllUsers,
  updateUserRole,
} from "../models/userModel.js";

const VALID_ROLES = ["admin", "leader", "user"];

function parseId(rawId) {
  const id = Number(rawId);
  if (!Number.isInteger(id) || id <= 0) {
    throw new AppError("Invalid user id", 400);
  }
  return id;
}

export async function listUsers(req, res) {
  const users = await getAllUsers();
  res.json({ users });
}

export async function createManagedUser(req, res) {
  const error = validateRegister(req.body);
  if (error) {
    throw new AppError(error, 400);
  }

  const role = req.body?.role ?? "user";
  if (!VALID_ROLES.includes(role)) {
    throw new AppError("Role must be admin, leader, or user", 400);
  }

  const name = req.body.name.trim();
  const email = req.body.email.trim().toLowerCase();
  const existing = await findByEmail(email);
  if (existing) {
    throw new AppError("Email already registered", 409);
  }

  const passwordHash = await bcrypt.hash(req.body.password, 10);
  const user = await createUser(name, email, passwordHash, role);
  res.status(201).json({ message: "User created", user });
}

export async function changeUserRole(req, res) {
  const id = parseId(req.params.id);
  const { role } = req.body ?? {};

  if (!VALID_ROLES.includes(role)) {
    throw new AppError("Role must be admin, leader, or user", 400);
  }
  if (id === req.user.id && role !== "admin") {
    throw new AppError("You cannot demote your own admin account", 400);
  }

  const existing = await findById(id);
  if (!existing) {
    throw new AppError("User not found", 404);
  }

  const user = await updateUserRole(id, role);
  res.json({ message: "User role updated", user });
}

export async function removeUser(req, res) {
  const id = parseId(req.params.id);

  if (id === req.user.id) {
    throw new AppError("You cannot delete your own account", 400);
  }

  const removed = await deleteUserById(id);
  if (!removed) {
    throw new AppError("User not found", 404);
  }

  res.json({ message: "User deleted", id: removed.id });
}
