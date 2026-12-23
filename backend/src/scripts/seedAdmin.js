import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import connectDB from "../config/database.js";
import { env } from "../config/env.js";
import { ROLES } from "../constants/roles.js";
import User from "../models/User.js";

const seedAdmin = async () => {
  const { name, email, password } = env.adminSeed;

  if (!name || !email || !password) {
    console.error(
      "ADMIN_NAME, ADMIN_EMAIL, and ADMIN_PASSWORD must be configured in backend/.env before running seed:admin."
    );
    process.exit(1);
  }

  if (password.length < 6) {
    console.error("ADMIN_PASSWORD must be at least 6 characters long.");
    process.exit(1);
  }

  await connectDB();

  const existing = await User.findOne({ email: email.toLowerCase() });
  if (existing) {
    console.log(`Administrator account already exists for ${existing.email}.`);
    await mongoose.connection.close();
    return;
  }

  const passwordHash = await bcrypt.hash(password, 12);
  const admin = await User.create({
    fullName: name,
    email: email.toLowerCase(),
    mobile: "+91-0000000000",
    passwordHash,
    role: ROLES.SUPER_ADMIN,
    isEmailVerified: true,
    emailVerifiedAt: new Date(),
    isActive: true,
    consentAccepted: true,
    consentAcceptedAt: new Date(),
  });

  console.log(`Initial super_admin created successfully: ${admin.email}`);
  await mongoose.connection.close();
};

seedAdmin().catch(async (err) => {
  console.error("seedAdmin failed:", err.message);
  await mongoose.connection.close().catch(() => {});
  process.exit(1);
});
