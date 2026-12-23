import mongoose from "mongoose";

const emailJobSchema = new mongoose.Schema(
  {
    to: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
    },
    subject: {
      type: String,
      required: true,
    },
    templateName: {
      type: String,
      required: true,
    },
    html: {
      type: String,
      required: true,
    },
    idempotencyKey: {
      type: String,
      unique: true,
      sparse: true,
    },
    status: {
      type: String,
      enum: ["pending", "sent", "failed", "pending_config"],
      default: "pending",
      index: true,
    },
    attempts: {
      type: Number,
      default: 0,
    },
    maxAttempts: {
      type: Number,
      default: 3,
    },
    lastError: {
      type: String,
      default: "",
    },
    sentAt: {
      type: Date,
      default: null,
    },
    messageId: {
      type: String,
      default: "",
    },
  },
  {
    timestamps: true,
    collection: "emailjobs",
  }
);

const EmailJob = mongoose.model("EmailJob", emailJobSchema);

export default EmailJob;
