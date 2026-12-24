import fs from "fs/promises";
import mongoose from "mongoose";
import path from "path";
import { fileURLToPath } from "url";
import connectDB from "../config/database.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const BACKUP_DIR = path.resolve(__dirname, "../../backups");

async function run() {
  await connectDB();
  await fs.mkdir(BACKUP_DIR, { recursive: true });

  const db = mongoose.connection.db;
  const collections = await db.listCollections().toArray();
  const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
  const backupData = {
    database: mongoose.connection.name,
    createdAt: new Date().toISOString(),
    collections: {},
  };

  let totalDocs = 0;
  for (const col of collections.sort((a, b) => a.name.localeCompare(b.name))) {
    const docs = await db.collection(col.name).find({}).toArray();
    backupData.collections[col.name] = docs;
    totalDocs += docs.length;
    console.log(`Backed up ${col.name}: ${docs.length} document(s)`);
  }

  const outFile = path.join(
    BACKUP_DIR,
    `${mongoose.connection.name}-backup-${timestamp}.json`
  );
  await fs.writeFile(outFile, JSON.stringify(backupData, null, 2), "utf8");

  console.log(`\nBackup complete: ${totalDocs} total document(s) saved to ${outFile}`);
  await mongoose.connection.close();
}

run().catch(async (err) => {
  console.error("Backup failed:", err.message);
  await mongoose.connection.close().catch(() => {});
  process.exit(1);
});
