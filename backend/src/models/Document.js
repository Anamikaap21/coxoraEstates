import mongoose from "mongoose";
import { DOCUMENT_STATUSES, DOCUMENT_TYPES } from "../constants/documentStatus.js";

const documentHistorySchema = new mongoose.Schema(
  {
    status: {
      type: String,
      enum: Object.values(DOCUMENT_STATUSES),
      required: true,
    },
    remarks: { type: String, default: "" },
    changedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    changedAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const documentSchema = new mongoose.Schema(
  {
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    booking: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Booking",
      default: null,
      index: true,
    },
    sellRequest: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "SellRequest",
      default: null,
      index: true,
    },
    documentType: {
      type: String,
      enum: DOCUMENT_TYPES,
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 140,
    },
    maskedIdentifier: {
      type: String,
      trim: true,
      default: "",
    },
    storageProvider: {
      type: String,
      enum: ["local", "private_object"],
      default: "local",
    },
    storageKey: {
      type: String,
      required: true,
    },
    encryptionIv: {
      type: String,
      default: "",
    },
    encryptionAuthTag: {
      type: String,
      default: "",
    },
    fileHash: {
      type: String,
      default: "",
    },
    mimeType: {
      type: String,
      required: true,
    },
    fileSize: {
      type: Number,
      required: true,
    },
    originalFilename: {
      type: String,
      trim: true,
      default: "",
    },
    originalExtension: {
      type: String,
      required: true,
    },
    scanStatus: {
      type: String,
      enum: ["pending_scan", "clean", "quarantined"],
      default: "clean",
    },
    status: {
      type: String,
      enum: Object.values(DOCUMENT_STATUSES),
      default: DOCUMENT_STATUSES.PENDING,
      index: true,
    },
    verificationMethod: {
      type: String,
      default: "manual_admin_review",
    },
    verifiedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    verifiedAt: {
      type: Date,
      default: null,
    },
    rejectionReason: {
      type: String,
      trim: true,
      default: "",
    },
    adminRemarks: {
      type: String,
      trim: true,
      default: "",
    },
    retentionUntil: {
      type: Date,
      default: null,
    },
    isDeleted: {
      type: Boolean,
      default: false,
    },
    history: {
      type: [documentHistorySchema],
      default: [],
    },
    isDemo: {
      type: Boolean,
      default: false,
      index: true,
    },
    demoKey: {
      type: String,
      default: null,
      index: true,
    },
  },
  {
    timestamps: true,
    collection: "documents",
  }
);

const Document = mongoose.model("Document", documentSchema);

export default Document;
