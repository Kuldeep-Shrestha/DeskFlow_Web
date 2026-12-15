import path from "node:path";
import { fileURLToPath } from "node:url";
import bcrypt from "bcryptjs";
import "dotenv/config";
import pool from "./db.js";
import {
  createAdmin,
  createUsersTable,
  findByEmail,
  hasAdmin,
  promoteToAdmin,
} from "../models/userModel.js";

export async function seedAdmin() {
  if (await hasAdmin()) {
    return null;
  }

  const isProd = process.env.NODE_ENV === "production";
  const envEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const envPassword = process.env.ADMIN_PASSWORD;
  const name = process.env.ADMIN_NAME?.trim() || "DeskFlow Admin";

  if (isProd && (!envEmail || !envPassword)) {
    console.warn(
      "Skipping admin seed in production: ADMIN_EMAIL and ADMIN_PASSWORD must be set."
    );
    return null;
  }

  const email = envEmail || "admin@deskflow.app";
  const password = envPassword || "Admin@1234";

  const existing = await findByEmail(email);
  if (existing) {
    const promoted = await promoteToAdmin(existing.id);
    console.log(`Promoted existing user ${email} to admin`);
    return promoted;
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const admin = await createAdmin(name, email, passwordHash);
  console.log(
    envEmail
      ? `Seeded admin account (${email})`
      : `Seeded default dev admin (${email} / Admin@1234). Set ADMIN_EMAIL and ADMIN_PASSWORD in .env to customize.`
  );
  return admin;
}

const isDirectRun =
  process.argv[1] &&
  path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isDirectRun) {
  try {
    await createUsersTable();
    const seeded = await seedAdmin();
    if (!seeded) {
      console.log("Admin user already exists; nothing to seed.");
    }
  } finally {
    await pool.end();
  }
}
