import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";
import { env } from "./env.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const backendRoot = path.resolve(__dirname, "../..");

export const STORAGE_PATHS = Object.freeze({
  properties: path.join(backendRoot, "uploads", "properties"),
  privateDocs: path.join(backendRoot, "uploads", "private"),
  temp: path.join(backendRoot, "uploads", "temp"),
});

export const ensureStorageDirectories = () => {
  Object.values(STORAGE_PATHS).forEach((dirPath) => {
    if (!fs.existsSync(dirPath)) {
      fs.mkdirSync(dirPath, { recursive: true });
    }
  });
};

export const storageConfig = {
  propertyProvider: env.propertyStorageProvider,
  privateProvider: env.privateStorageProvider,
  maxImageSizeBytes: 8 * 1024 * 1024, // 8 MB
  maxDocumentSizeBytes: 10 * 1024 * 1024, // 10 MB
  allowedImageMimeTypes: ["image/jpeg", "image/jpg", "image/png", "image/webp"],
  allowedDocumentMimeTypes: [
    "application/pdf",
    "image/jpeg",
    "image/jpg",
    "image/png",
  ],
};
