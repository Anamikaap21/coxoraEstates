import cloudinary from "../../config/cloudinary.js";
import { isCloudinaryConfigured } from "../../config/env.js";
import ApiError from "../../utils/ApiError.js";

export const uploadBufferToCloudinary = (buffer, folder = "coxora-estates/properties") => {
  if (!isCloudinaryConfigured()) {
    throw new ApiError(
      500,
      "Cloudinary credentials are not configured for public image storage."
    );
  }

  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder,
        resource_type: "image",
        transformation: [{ quality: "auto", fetch_format: "auto" }],
      },
      (error, result) => {
        if (error) {
          return reject(
            new ApiError(500, `Cloudinary upload failed: ${error.message}`)
          );
        }
        resolve({
          url: result.secure_url,
          publicId: result.public_id,
          provider: "cloudinary",
        });
      }
    );

    stream.end(buffer);
  });
};

export const deleteFromCloudinary = async (publicId) => {
  if (!publicId || !isCloudinaryConfigured()) return;
  await cloudinary.uploader.destroy(publicId, { resource_type: "image" });
};
