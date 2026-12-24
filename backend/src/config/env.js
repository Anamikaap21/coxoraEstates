import dotenv from "dotenv";

dotenv.config();

const isProduction = process.env.NODE_ENV === "production";
const isTest = process.env.NODE_ENV === "test";

export const env = {
  nodeEnv: process.env.NODE_ENV || "development",
  isProduction,
  isTest,
  port: Number(process.env.PORT) || 5000,
  mongoUri: process.env.MONGO_URI || "",
  mongoDbName: process.env.MONGO_DB_NAME || "CoxoraEstates",
  testMongoUri: process.env.TEST_MONGO_URI || "",
  testMongoDbName: process.env.TEST_MONGO_DB_NAME || "CoxoraEstates_test",
  jwtSecret:
    process.env.JWT_SECRET ||
    (isProduction ? "" : "dev_coxora_jwt_secret_change_in_production_min_32"),
  jwtRefreshSecret:
    process.env.JWT_REFRESH_SECRET ||
    (isProduction ? "" : "dev_coxora_refresh_secret_change_in_production_32"),
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || "15m",
  jwtRefreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN || "7d",
  frontendUrl: process.env.FRONTEND_URL || "http://localhost:5173",
  smtp: {
    host: process.env.SMTP_HOST || "",
    port: Number(process.env.SMTP_PORT) || 587,
    secure: process.env.SMTP_SECURE === "true",
    user: process.env.SMTP_USER || "",
    pass: process.env.SMTP_PASS || "",
    fromEmail: process.env.SMTP_FROM_EMAIL || "",
    fromName: process.env.SMTP_FROM_NAME || "Coxora Estates",
  },
  propertyStorageProvider: process.env.PROPERTY_STORAGE_PROVIDER || "local",
  cloudinary: {
    cloudName: process.env.CLOUDINARY_CLOUD_NAME || "",
    apiKey: process.env.CLOUDINARY_API_KEY || "",
    apiSecret: process.env.CLOUDINARY_API_SECRET || "",
  },
  privateStorageProvider: process.env.PRIVATE_STORAGE_PROVIDER || "local",
  privateStorageEncryptionKey:
    process.env.PRIVATE_STORAGE_ENCRYPTION_KEY ||
    (isProduction
      ? ""
      : "0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef"),
  privateStorageBucket: process.env.PRIVATE_STORAGE_BUCKET || "",
  privateStorageRegion: process.env.PRIVATE_STORAGE_REGION || "",
  privateStorageAccessKey: process.env.PRIVATE_STORAGE_ACCESS_KEY || "",
  privateStorageSecretKey: process.env.PRIVATE_STORAGE_SECRET_KEY || "",
  adminSeed: {
    name: process.env.ADMIN_NAME || "",
    email: process.env.ADMIN_EMAIL || "",
    password: process.env.ADMIN_PASSWORD || "",
  },
  presentationMode:
    process.env.PRESENTATION_MODE !== undefined
      ? process.env.PRESENTATION_MODE === "true"
      : !isProduction,
  demoCustomer: {
    name: process.env.DEMO_CUSTOMER_NAME || "Aarav Malhotra",
    email: process.env.DEMO_CUSTOMER_EMAIL || "",
    password: process.env.DEMO_CUSTOMER_PASSWORD || "",
  },
};

export const validateEnv = () => {
  const warnings = [];
  const errors = [];

  if (!env.isTest && !env.mongoUri) {
    errors.push("MONGO_URI is required");
  }

  if (env.isProduction) {
    if (!env.jwtSecret || env.jwtSecret.length < 32) {
      errors.push("JWT_SECRET (>=32 chars) is required in production");
    }
    if (!env.jwtRefreshSecret || env.jwtRefreshSecret.length < 32) {
      errors.push("JWT_REFRESH_SECRET (>=32 chars) is required in production");
    }
    if (
      env.propertyStorageProvider !== "cloudinary" &&
      !(env.presentationMode && env.propertyStorageProvider === "local")
    ) {
      errors.push(
        "PROPERTY_STORAGE_PROVIDER must be 'cloudinary' in production",
      );
    }

    if (
      env.propertyStorageProvider === "cloudinary" &&
      (!env.cloudinary.cloudName ||
        !env.cloudinary.apiKey ||
        !env.cloudinary.apiSecret)
    ) {
      errors.push("Cloudinary credentials are required in production");
    }
    if (env.privateStorageProvider === "local" && !env.presentationMode) {
      errors.push(
        "PRIVATE_STORAGE_PROVIDER cannot be 'local' in production; configure private encrypted object storage",
      );
    }
    if (!env.privateStorageEncryptionKey) {
      errors.push("PRIVATE_STORAGE_ENCRYPTION_KEY is required in production");
    }
  }

  if (!env.smtp.host || !env.smtp.user || !env.smtp.pass) {
    warnings.push(
      "SMTP credentials not fully configured. Live email delivery is pending configuration.",
    );
  }

  if (env.propertyStorageProvider === "local") {
    warnings.push(
      "PROPERTY_STORAGE_PROVIDER=local (permitted for development only). Configure Cloudinary for production.",
    );
  }

  if (env.privateStorageProvider === "local") {
    warnings.push(
      "PRIVATE_STORAGE_PROVIDER=local (permitted for development only). Configure encrypted cloud object storage for production.",
    );
  }

  if (errors.length > 0) {
    throw new Error(`Environment validation failed:\n- ${errors.join("\n- ")}`);
  }

  return { warnings };
};

export const isSmtpConfigured = () =>
  Boolean(
    env.smtp.host && env.smtp.user && env.smtp.pass && env.smtp.fromEmail,
  );

export const isCloudinaryConfigured = () =>
  Boolean(
    env.cloudinary.cloudName &&
    env.cloudinary.apiKey &&
    env.cloudinary.apiSecret,
  );
