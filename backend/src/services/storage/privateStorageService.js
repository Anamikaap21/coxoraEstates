import crypto from "crypto";
import fs from "fs/promises";
import path from "path";
import { env } from "../../config/env.js";
import {
  ensureStorageDirectories,
  STORAGE_PATHS,
} from "../../config/storage.js";
import ApiError from "../../utils/ApiError.js";

const getEncryptionKey = () => {
  const raw = env.privateStorageEncryptionKey || "";
  if (/^[0-9a-fA-F]{64}$/.test(raw)) {
    return Buffer.from(raw, "hex");
  }
  return crypto.createHash("sha256").update(raw).digest();
};

export const encryptAndSavePrivateDocument = async (buffer, extension) => {
  if (env.isProduction && env.presentationMode) {
    throw new ApiError(
      403,
      "Document uploads are temporarily disabled in presentation mode.",
    );
  }
  if (
    env.privateStorageProvider === "private_object" &&
    (!env.privateStorageBucket || !env.privateStorageAccessKey)
  ) {
    throw new ApiError(
      500,
      "Private encrypted object storage credentials are not configured.",
    );
  }

  ensureStorageDirectories();
  const key = getEncryptionKey();
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv("aes-256-gcm", key, iv);

  const encrypted = Buffer.concat([cipher.update(buffer), cipher.final()]);
  const authTag = cipher.getAuthTag();
  const fileHash = crypto.createHash("sha256").update(buffer).digest("hex");

  const storageKey = `doc-${Date.now()}-${crypto.randomBytes(10).toString("hex")}.${extension}.enc`;
  const targetPath = path.join(STORAGE_PATHS.privateDocs, storageKey);

  await fs.writeFile(targetPath, encrypted);

  return {
    storageProvider:
      env.privateStorageProvider === "private_object"
        ? "private_object"
        : "local",
    storageKey,
    encryptionIv: iv.toString("hex"),
    encryptionAuthTag: authTag.toString("hex"),
    fileHash,
  };
};

export const readAndDecryptPrivateDocument = async ({
  storageKey,
  encryptionIv,
  encryptionAuthTag,
}) => {
  const safeKey = path.basename(storageKey);
  const targetPath = path.resolve(STORAGE_PATHS.privateDocs, safeKey);

  if (!targetPath.startsWith(path.resolve(STORAGE_PATHS.privateDocs))) {
    throw new ApiError(403, "Invalid document storage path.");
  }

  let encryptedBuffer;
  try {
    encryptedBuffer = await fs.readFile(targetPath);
  } catch (err) {
    if (err.code === "ENOENT") {
      throw new ApiError(404, "Encrypted document file not found.");
    }
    throw err;
  }

  const key = getEncryptionKey();
  const decipher = crypto.createDecipheriv(
    "aes-256-gcm",
    key,
    Buffer.from(encryptionIv, "hex"),
  );
  decipher.setAuthTag(Buffer.from(encryptionAuthTag, "hex"));

  return Buffer.concat([decipher.update(encryptedBuffer), decipher.final()]);
};

export const deletePrivateDocumentFile = async (storageKey) => {
  if (!storageKey) return;
  const safeKey = path.basename(storageKey);
  const targetPath = path.resolve(STORAGE_PATHS.privateDocs, safeKey);

  if (!targetPath.startsWith(path.resolve(STORAGE_PATHS.privateDocs))) {
    return;
  }

  try {
    await fs.unlink(targetPath);
  } catch (err) {
    if (err.code !== "ENOENT") {
      throw err;
    }
  }
};
