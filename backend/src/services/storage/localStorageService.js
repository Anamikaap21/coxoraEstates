import fs from "fs/promises";
import path from "path";
import crypto from "crypto";
import { ensureStorageDirectories, STORAGE_PATHS } from "../../config/storage.js";

export const savePublicImageLocally = async (buffer, extension = "webp", subFolder = "properties") => {
  ensureStorageDirectories();
  const baseDir =
    subFolder === "properties"
      ? STORAGE_PATHS.properties
      : path.join(STORAGE_PATHS.properties, subFolder);

  await fs.mkdir(baseDir, { recursive: true });
  const filename = `${Date.now()}-${crypto.randomBytes(8).toString("hex")}.${extension}`;
  const fullPath = path.join(baseDir, filename);

  await fs.writeFile(fullPath, buffer);

  const relativePath =
    subFolder === "properties" ? filename : `${subFolder}/${filename}`;

  return {
    url: `/uploads/properties/${relativePath}`,
    publicId: relativePath,
    provider: "local",
  };
};

export const deleteLocalPublicImage = async (publicId) => {
  if (!publicId) return;
  const safeRelative = path.normalize(publicId).replace(/^(\.\.(\/|\\|$))+/, "");
  const fullPath = path.resolve(STORAGE_PATHS.properties, safeRelative);

  if (!fullPath.startsWith(path.resolve(STORAGE_PATHS.properties))) {
    return;
  }

  try {
    await fs.unlink(fullPath);
  } catch (err) {
    if (err.code !== "ENOENT") {
      throw err;
    }
  }
};
