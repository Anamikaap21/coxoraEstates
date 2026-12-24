import fs from "fs/promises";
import path from "path";
import { fileURLToPath } from "url";
import connectDB from "../config/database.js";
import mongoose from "mongoose";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const REPO_ROOT = path.resolve(__dirname, "../../..");
const BACKUP_DIR = path.resolve(__dirname, "../../backups");
const UPLOADS_DIR = path.resolve(__dirname, "../../uploads/properties");
const PUBLIC_IMAGES_DIR = path.join(REPO_ROOT, "frontend", "public", "images");

const FILE_MAP = {
  "home-1": [
    { src: "home-1-exterior-83ad8b8f37f0.webp", dest: "cover.webp" },
    { src: "home-1-living_room-3c81461d5ecd.webp", dest: "living-room-entrance.webp" },
    { src: "home-1-living_room-298558549603.webp", dest: "living-room-tv-unit.webp" },
    { src: "home-1-bedroom-468ceb6b4823.webp", dest: "bedroom.webp" },
    { src: "home-1-kitchen-bc944e6e8511.webp", dest: "kitchen.webp" },
    { src: "home-1-balcony-ab70984900f0.webp", dest: "balcony.webp" },
    { src: "home-1-bathroom-b8d48dea1b03.webp", dest: "bathroom.webp" },
  ],
  "home-2": [
    { src: "home-2-exterior-a16b71a7629a.webp", dest: "cover.webp" },
    { src: "home-2-living_room-07b3e4a71a0a.webp", dest: "living-room.webp" },
    { src: "home-2-master_bedroom-d8c579004ac2.webp", dest: "master-bedroom.webp" },
    { src: "home-2-kitchen-e30bea373691.webp", dest: "kitchen.webp" },
    { src: "home-2-bathroom-d2fb9d017049.webp", dest: "bathroom.webp" },
    { src: "home-2-balcony-c35213917ddf.webp", dest: "balcony.webp" },
  ],
  "home-3": [
    { src: "home-3-exterior-ee4775ee9488.webp", dest: "cover.webp" },
    { src: "home-3-kitchen-39f88eaf62e1.webp", dest: "kitchen.webp" },
    { src: "home-3-bathroom-46e512c9f717.webp", dest: "bathroom.webp" },
    { src: "home-3-living_room-b6ec8fd4edb4.webp", dest: "living-room.webp" },
    { src: "home-3-living_room-c42894eca49d.webp", dest: "living-room-tv-wall.webp" },
    { src: "home-3-master_bedroom-5b8a6c878794.webp", dest: "master-bedroom.webp" },
    { src: "home-3-balcony-aa06e9c02fe0.webp", dest: "balcony.webp" },
  ],
  "home-4": [
    { src: "home-4-exterior-672f211c84d9.webp", dest: "cover.webp" },
    { src: "home-4-kitchen-404c10ca422b.webp", dest: "kitchen.webp" },
    { src: "home-4-bathroom-250d745b1999.webp", dest: "bathroom.webp" },
    { src: "home-4-living_room-cac14a3585e0.webp", dest: "living-room.webp" },
    { src: "home-4-living_room-62c5c41c9b54.webp", dest: "living-room-tv-wall.webp" },
    { src: "home-4-master_bedroom-f0f8e4266a18.webp", dest: "master-bedroom.webp" },
    { src: "home-4-balcony-e74b9a0268b5.webp", dest: "balcony.webp" },
  ],
};

async function run() {
  // 1. Ensure clean directory structure
  for (const dir of ["banners", "common", "logos"]) {
    const full = path.join(PUBLIC_IMAGES_DIR, dir);
    await fs.mkdir(full, { recursive: true });
    await fs.writeFile(path.join(full, ".gitkeep"), "", { flag: "a" });
  }

  // 2. Copy all 27 current property images into frontend/public/images/properties/home-{1..4}/
  const urlMap = new Map();
  let copiedCount = 0;

  for (const [slug, entries] of Object.entries(FILE_MAP)) {
    const targetDir = path.join(PUBLIC_IMAGES_DIR, "properties", slug);
    await fs.mkdir(targetDir, { recursive: true });

    for (const entry of entries) {
      const srcPath = path.join(UPLOADS_DIR, entry.src);
      const destPath = path.join(targetDir, entry.dest);
      await fs.copyFile(srcPath, destPath);
      const oldUrl = `/uploads/properties/${entry.src}`;
      const newUrl = `/images/properties/${slug}/${entry.dest}`;
      urlMap.set(oldUrl, newUrl);
      copiedCount += 1;
      console.log(`COPIED: ${entry.src} -> frontend/public${newUrl}`);
    }
  }

  // 3. Connect to MongoDB Atlas, backup property records, and update ONLY image URL/publicId
  await connectDB();
  const db = mongoose.connection.db;
  const col = db.collection("properties");
  const existingProps = await col.find({ isDeleted: false }).sort({ slug: 1 }).toArray();

  await fs.mkdir(BACKUP_DIR, { recursive: true });
  const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
  const backupFile = path.join(BACKUP_DIR, `properties-before-public-images-${timestamp}.json`);
  await fs.writeFile(backupFile, JSON.stringify(existingProps, null, 2), "utf8");
  console.log(`\nBACKUP SAVED: ${backupFile} (${existingProps.length} property records)`);

  let updatedUrls = 0;
  for (const prop of existingProps) {
    let changed = false;
    const nextImages = (prop.images || []).map((img) => {
      const mapped = urlMap.get(img.url);
      if (mapped) {
        changed = true;
        updatedUrls += 1;
        return {
          ...img,
          url: mapped,
          publicId: "",
          provider: "local",
        };
      }
      return img;
    });

    if (changed) {
      await col.updateOne(
        { _id: prop._id },
        { $set: { images: nextImages, updatedAt: new Date() } }
      );
      console.log(`UPDATED DB: ${prop.title} (${prop._id}) -> ${nextImages.length} image URLs`);
    } else {
      console.log(`SKIPPED DB: ${prop.title} (${prop._id}) — already mapped or no matching upload URLs`);
    }
  }

  console.log(`\nDONE: ${copiedCount} images copied, ${updatedUrls} MongoDB image URLs updated.`);
  await mongoose.connection.close();
}

run().catch(async (err) => {
  console.error("Migration failed:", err);
  await mongoose.connection.close().catch(() => {});
  process.exit(1);
});
