import mongoose from "mongoose";
import { DOCUMENT_TYPES } from "../constants/documentStatus.js";

const documentRequirementSchema = new mongoose.Schema(
  {
    transactionType: {
      type: String,
      enum: ["buy", "rent", "sell"],
      required: true,
      index: true,
    },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
      default: null,
    },
    documentType: {
      type: String,
      enum: DOCUMENT_TYPES,
      required: true,
    },
    label: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      trim: true,
      default: "",
    },
    acceptedAlternatives: {
      type: [String],
      default: [],
    },
    acceptedFormats: {
      type: [String],
      default: ["application/pdf", "image/jpeg", "image/png"],
    },
    maxFileSizeMb: {
      type: Number,
      default: 10,
      min: 1,
      max: 20,
    },
    isRequired: {
      type: Boolean,
      default: true,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    displayOrder: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
    collection: "documentrequirements",
  }
);

const DocumentRequirement = mongoose.model(
  "DocumentRequirement",
  documentRequirementSchema
);

export default DocumentRequirement;
