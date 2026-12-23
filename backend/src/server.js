import mongoose from "mongoose";
import app from "./app.js";
import connectDB from "./config/database.js";
import { env, validateEnv } from "./config/env.js";
import { startBackgroundJobs, stopBackgroundJobs } from "./jobs/index.js";
import logger from "./utils/logger.js";

const startServer = async () => {
  const { warnings } = validateEnv();
  warnings.forEach((warning) => logger.warn(warning));

  await connectDB();

  const server = app.listen(env.port, () => {
    logger.info(`Coxora Estates Backend running on http://localhost:${env.port}`);
  });

  startBackgroundJobs();

  const shutdown = async (signal) => {
    logger.info(`Received ${signal}. Shutting down gracefully...`);
    stopBackgroundJobs();
    server.close(async () => {
      await mongoose.connection.close();
      process.exit(0);
    });
    setTimeout(() => process.exit(1), 10000);
  };

  process.on("SIGTERM", () => shutdown("SIGTERM"));
  process.on("SIGINT", () => shutdown("SIGINT"));
};

startServer().catch((err) => {
  logger.error("Failed to start server", { message: err.message });
  process.exit(1);
});
