import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";
import { ROLES } from "../src/constants/roles.js";
import Category from "../src/models/Category.js";
import User from "../src/models/User.js";

process.env.NODE_ENV = "test";
process.env.JWT_SECRET = "test_coxora_jwt_secret_minimum_32_characters_long";
process.env.JWT_REFRESH_SECRET =
  "test_coxora_refresh_secret_minimum_32_characters";
process.env.PROPERTY_STORAGE_PROVIDER = "local";
process.env.PRIVATE_STORAGE_PROVIDER = "local";

let mongoServer = null;

export const connectTestDB = async () => {
  const uri = process.env.TEST_MONGO_URI;
  const dbName = process.env.TEST_MONGO_DB_NAME || "CoxoraEstates_test";

  if (uri) {
    await mongoose.connect(uri, { dbName });
    return;
  }

  mongoServer = await MongoMemoryServer.create({
    instance: { launchTimeout: 30000 },
  });
  await mongoose.connect(mongoServer.getUri(), { dbName });
};

export const clearTestDB = async () => {
  const collections = mongoose.connection.collections;
  for (const key of Object.keys(collections)) {
    await collections[key].deleteMany({});
  }
};

export const closeTestDB = async () => {
  await mongoose.connection.dropDatabase().catch(() => {});
  await mongoose.connection.close();
  if (mongoServer) {
    await mongoServer.stop();
    mongoServer = null;
  }
};

export const createTestAdmin = async (email = "admin@coxora.test") => {
  const passwordHash = await bcrypt.hash("AdminPass#2026!", 10);
  return User.create({
    fullName: "Test Super Admin",
    email,
    mobile: "+919999999999",
    passwordHash,
    role: ROLES.SUPER_ADMIN,
    isEmailVerified: true,
    isActive: true,
    consentAccepted: true,
    consentAcceptedAt: new Date(),
  });
};

export const createTestCategory = async (overrides = {}) => {
  return Category.create({
    name: overrides.name || "Apartments",
    slug: overrides.slug || "apartments",
    propertyTypeGroup: overrides.propertyTypeGroup || "residential",
    isActive: true,
    displayOrder: 1,
  });
};

// Minimal valid 1x1 PNG buffer
export const createSyntheticPngBuffer = () =>
  Buffer.from(
    "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==",
    "base64"
  );

export const createSyntheticPdfBuffer = () =>
  Buffer.from("%PDF-1.4\n1 0 obj\n<< /Type /Catalog >>\nendobj\ntrailer\n<<>>\n%%EOF\n");
