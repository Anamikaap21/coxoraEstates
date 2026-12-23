import sharp from "sharp";
import { env } from "../../config/env.js";
import { validateFileMagicBytes } from "../../middleware/uploadMiddleware.js";
import ApiError from "../../utils/ApiError.js";
import {
  deleteFromCloudinary,
  uploadBufferToCloudinary,
} from "./cloudinaryService.js";
import {
  deleteLocalPublicImage,
  savePublicImageLocally,
} from "./localStorageService.js";

export const processAndUploadPublicImage = async (
  file,
  folder = "properties"
) => {
  if (!file || !file.buffer) {
    throw new ApiError(400, "No image file provided.");
  }

  if (!validateFileMagicBytes(file.buffer, file.mimetype)) {
    throw new ApiError(
      400,
      "File content does not match its declared image type."
    );
  }

  const optimizedBuffer = await sharp(file.buffer)
    .rotate()
    .resize({
      width: 1600,
      height: 1200,
      fit: "inside",
      withoutEnlargement: true,
    })
    .webp({ quality: 84 })
    .toBuffer();

  if (env.propertyStorageProvider === "cloudinary") {
    return uploadBufferToCloudinary(
      optimizedBuffer,
      `coxora-estates/${folder}`
    );
  }

  return savePublicImageLocally(optimizedBuffer, "webp", folder);
};

export const deletePublicImage = async ({ publicId, provider }) => {
  if (!publicId) return;
  if (provider === "cloudinary") {
    await deleteFromCloudinary(publicId);
  } else {
    await deleteLocalPublicImage(publicId);
  }
};
