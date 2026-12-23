import multer from "multer";
import ApiError from "../utils/ApiError.js";
import { storageConfig } from "../config/storage.js";

const memoryStorage = multer.memoryStorage();

const imageFileFilter = (_req, file, cb) => {
  if (!storageConfig.allowedImageMimeTypes.includes(file.mimetype)) {
    return cb(
      new ApiError(
        415,
        "Invalid image type. Only JPG, JPEG, PNG, and WEBP images are allowed."
      )
    );
  }
  cb(null, true);
};

const documentFileFilter = (_req, file, cb) => {
  if (!storageConfig.allowedDocumentMimeTypes.includes(file.mimetype)) {
    return cb(
      new ApiError(
        415,
        "Invalid document format. Only PDF, JPG, JPEG, and PNG files are allowed."
      )
    );
  }
  cb(null, true);
};

export const uploadPropertyImages = multer({
  storage: memoryStorage,
  fileFilter: imageFileFilter,
  limits: {
    fileSize: storageConfig.maxImageSizeBytes,
    files: 15,
  },
});

export const uploadSingleImage = multer({
  storage: memoryStorage,
  fileFilter: imageFileFilter,
  limits: {
    fileSize: storageConfig.maxImageSizeBytes,
    files: 1,
  },
});

export const uploadPrivateDocument = multer({
  storage: memoryStorage,
  fileFilter: documentFileFilter,
  limits: {
    fileSize: storageConfig.maxDocumentSizeBytes,
    files: 1,
  },
});

export const uploadBookingDocuments = multer({
  storage: memoryStorage,
  fileFilter: documentFileFilter,
  limits: {
    fileSize: storageConfig.maxDocumentSizeBytes,
    files: 10,
  },
});

/**
 * Validate file magic bytes to prevent MIME-type spoofing.
 */
export const validateFileMagicBytes = (buffer, mimetype) => {
  if (!buffer || buffer.length < 4) {
    return false;
  }

  const hex4 = buffer.subarray(0, 4).toString("hex").toLowerCase();

  if (mimetype === "application/pdf") {
    return buffer.subarray(0, 5).toString("ascii") === "%PDF-";
  }

  if (mimetype === "image/png") {
    return hex4 === "89504e47";
  }

  if (mimetype === "image/jpeg" || mimetype === "image/jpg") {
    return hex4.startsWith("ffd8ff");
  }

  if (mimetype === "image/webp") {
    const riff = buffer.subarray(0, 4).toString("ascii");
    const webp = buffer.subarray(8, 12).toString("ascii");
    return riff === "RIFF" && webp === "WEBP";
  }

  return false;
};
