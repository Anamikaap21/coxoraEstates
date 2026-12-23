import fs from "fs/promises";
import path from "path";
import { STORAGE_PATHS } from "../config/storage.js";
import logger from "../utils/logger.js";

export const runCleanupUploadsJob = async () => {
  try {
    const entries = await fs.readdir(STORAGE_PATHS.temp);
    const cutoff = Date.now() - 6 * 60 * 60 * 1000;

    for (const name of entries) {
      if (name === ".gitkeep") continue;
      const filePath = path.join(STORAGE_PATHS.temp, name);
      const stat = await fs.stat(filePath);
      if (stat.mtimeMs < cutoff) {
        await fs.unlink(filePath);
      }
    }
  } catch (err) {
    if (err.code !== "ENOENT") {
      logger.error("Cleanup uploads job failed", { message: err.message });
    }
  }
};
