import mongoose from "mongoose";
import connectDB from "../config/database.js";
import Category from "../models/Category.js";

const DEFAULT_CATEGORIES = [
  {
    name: "Apartments",
    slug: "apartments",
    description: "Luxury high-rise and boutique residential apartments.",
    propertyTypeGroup: "residential",
    displayOrder: 1,
  },
  {
    name: "Flats",
    slug: "flats",
    description: "Thoughtfully planned modern residential flats.",
    propertyTypeGroup: "residential",
    displayOrder: 2,
  },
  {
    name: "Builder Floors",
    slug: "builder-floors",
    description: "Low-rise independent luxury floors with private access.",
    propertyTypeGroup: "residential",
    displayOrder: 3,
  },
  {
    name: "Villas",
    slug: "villas",
    description: "Private gated villas with landscaped grounds.",
    propertyTypeGroup: "residential",
    displayOrder: 4,
  },
  {
    name: "Independent Houses",
    slug: "independent-houses",
    description: "Freehold independent residences crafted for privacy.",
    propertyTypeGroup: "residential",
    displayOrder: 5,
  },
  {
    name: "Plots and Land",
    slug: "plots-and-land",
    description: "Verified residential plots and investment land parcels.",
    propertyTypeGroup: "plot",
    displayOrder: 6,
  },
  {
    name: "Commercial Properties",
    slug: "commercial-properties",
    description: "Grade-A office suites, retail showrooms, and commercial spaces.",
    propertyTypeGroup: "commercial",
    displayOrder: 7,
  },
];

const seedCategories = async () => {
  await connectDB();

  for (const item of DEFAULT_CATEGORIES) {
    await Category.findOneAndUpdate(
      { slug: item.slug },
      { $setOnInsert: item },
      { upsert: true, new: true }
    );
  }

  console.log("Default property categories verified/seeded.");
  await mongoose.connection.close();
};

seedCategories().catch(async (err) => {
  console.error("seedCategories failed:", err.message);
  await mongoose.connection.close().catch(() => {});
  process.exit(1);
});
