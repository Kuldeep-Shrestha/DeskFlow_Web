import express from "express";
import cookieParser from "cookie-parser";
import studentsRoutes from "./routes/studentRoutes.js";
import authRoutes from "./routes/authRoutes.js";
import ticketRoutes from "./routes/ticketRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import profileRoutes from "./routes/profileRoutes.js";
import { logger } from "./middleware/logger.js";
import { notFound } from "./middleware/notFound.js";
import { errorHandler } from "./middleware/errorHandler.js";
import { protect, requireRole } from "./middleware/authMiddleware.js";
import { UPLOADS_DIR, ensureUploadDirs } from "./config/paths.js";

const app = express();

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

export default app;
