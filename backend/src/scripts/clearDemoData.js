import mongoose from "mongoose";
import connectDB from "../config/database.js";
import { env } from "../config/env.js";
import AuditLog from "../models/AuditLog.js";
import Banner from "../models/Banner.js";
import Booking from "../models/Booking.js";
import BookingStatusHistory from "../models/BookingStatusHistory.js";
import Document from "../models/Document.js";
import Enquiry from "../models/Enquiry.js";
import Notification from "../models/Notification.js";
import PaymentRecord from "../models/PaymentRecord.js";
import Property from "../models/Property.js";
import Rental from "../models/Rental.js";
import SellRequest from "../models/SellRequest.js";
import SiteVisit from "../models/SiteVisit.js";
import Testimonial from "../models/Testimonial.js";
import User from "../models/User.js";
import Wishlist from "../models/Wishlist.js";
import { deletePrivateDocumentFile } from "../services/storage/privateStorageService.js";

async function run() {
  if (env.isProduction && !env.presentationMode) {
    console.error("clearDemoData is disabled in production.");
    process.exit(1);
  }

  const confirmed = process.argv.includes("--confirm");
  if (!confirmed) {
    console.error(
      "Safety check: pass --confirm to delete ONLY records marked with isDemo: true.\nExample: npm run clear:demo -- --confirm"
    );
    process.exit(1);
  }

  await connectDB();

  // Delete encrypted demo document blobs on disk first
  const demoDocs = await Document.find({ isDemo: true }).select("storageKey");
  for (const doc of demoDocs) {
    await deletePrivateDocumentFile(doc.storageKey).catch(() => {});
  }

  const demoFilter = { isDemo: true };
  const results = await Promise.all([
    PaymentRecord.deleteMany(demoFilter),
    BookingStatusHistory.deleteMany(demoFilter),
    Rental.deleteMany(demoFilter),
    Document.deleteMany(demoFilter),
    Booking.deleteMany(demoFilter),
    SellRequest.deleteMany(demoFilter),
    SiteVisit.deleteMany(demoFilter),
    Enquiry.deleteMany(demoFilter),
    Wishlist.deleteMany(demoFilter),
    Notification.deleteMany(demoFilter),
    Banner.deleteMany(demoFilter),
    Testimonial.deleteMany(demoFilter),
    AuditLog.deleteMany(demoFilter),
    Property.deleteMany(demoFilter),
    User.deleteMany({ ...demoFilter, role: "customer" }),
  ]);

  const totalDeleted = results.reduce((sum, r) => sum + (r.deletedCount || 0), 0);
  console.log(
    `Safe demo cleanup completed in "${mongoose.connection.name}". Removed ${totalDeleted} demo records (super_admin, non-demo records, categories, and settings preserved).`
  );

  await mongoose.connection.close();
}

run().catch(async (err) => {
  console.error("clearDemoData failed:", err.message);
  await mongoose.connection.close().catch(() => {});
  process.exit(1);
});
