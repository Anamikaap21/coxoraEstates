import { Router } from "express";
import mongoose from "mongoose";
import { isCloudinaryConfigured, isSmtpConfigured } from "../config/env.js";

const router = Router();

router.get("/", (_req, res) => {
  const dbReady = mongoose.connection.readyState === 1;
  res.status(dbReady ? 200 : 503).json({
    success: dbReady,
    message: dbReady ? "Coxora Estates API is healthy" : "Database disconnected",
    data: {
      status: dbReady ? "ok" : "degraded",
      database: mongoose.connection.name || null,
      smtpConfigured: isSmtpConfigured(),
      cloudinaryConfigured: isCloudinaryConfigured(),
      timestamp: new Date().toISOString(),
    },
  });
});

export default router;
