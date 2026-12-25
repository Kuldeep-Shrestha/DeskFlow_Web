import "dotenv/config";
import express from "express";
import cookieParser from "cookie-parser";
import studentsRoutes from "./src/routes/studentRoutes.js";
import authRoutes from "./src/routes/authRoutes.js";
import ticketRoutes from "./src/routes/ticketRoutes.js";
import userRoutes from "./src/routes/userRoutes.js";
import profileRoutes from "./src/routes/profileRoutes.js";
import { logger } from "./src/middleware/logger.js";
import { notFound } from "./src/middleware/notFound.js";
import { errorHandler } from "./src/middleware/errorHandler.js";
import { protect, requireRole } from "./src/middleware/authMiddleware.js";
import { initDb } from "./src/config/initDb.js";
import { UPLOADS_DIR, ensureUploadDirs } from "./src/config/paths.js";

const app = express();
const PORT = process.env.PORT || 8000;

ensureUploadDirs();
app.use(express.json({ limit: "5mb" }));
app.use(cookieParser());
app.use(logger);
app.use("/uploads", express.static(UPLOADS_DIR));

app.get("/", (req, res) => {
  res.send("Backend says hello to you!");
});

app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    message: "Server is healthy",
  });
});

app.get("/api/about", (req, res) => {
  res.json({
    project: "class",
    version: "v1.2.1",
  });
});

app.use("/api/students", protect, studentsRoutes);
app.use("/api/tickets", protect, ticketRoutes);
app.use("/api/users", protect, requireRole("admin"), userRoutes);
app.use("/api/profile", protect, profileRoutes);
app.use("/api/auth", authRoutes);

app.use(notFound);
app.use(errorHandler);

async function start() {
  try {
    await initDb();
    app.listen(PORT, () => {
      console.log(`Server started at ${PORT}`);
    });
  } catch (error) {
    console.error("Could not start the server:", error.message || error);
    process.exit(1);
  }
}

start();
