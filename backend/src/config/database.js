import mongoose from "mongoose";
import { env } from "./env.js";

const connectDB = async () => {
  if (!env.mongoUri) {
    throw new Error("MONGO_URI is not configured");
  }

  const dbName = "coxoraEstates";

  const conn = await mongoose.connect(env.mongoUri, {
    dbName,
    serverSelectionTimeoutMS: 10000,
  });

  if (conn.connection.name !== dbName) {
    throw new Error(
      `Connected to unexpected database "${conn.connection.name}". Expected "${dbName}".`,
    );
  }

  console.log(
    `MongoDB Connected: ${conn.connection.host}/${conn.connection.name}`,
  );

  return conn;
};

export default connectDB;
