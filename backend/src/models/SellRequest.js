import mongoose from "mongoose";
import { SELL_REQUEST_STATUSES } from "../constants/enquiryStatus.js";

const sellRequestSchema = new mongoose.Schema(
  {
    sellRequestCode: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    customer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    ownerName: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
    },
    mobile: {
      type: String,
      required: true,
      trim: true,
    },
    propertyTitle: {
      type: String,
      required: true,
      trim: true,
      maxlength: 180,
    },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
      required: true,
    },
    listingPurpose: {
      type: String,
      enum: ["sale", "rent"],
      default: "sale",
    },
    fullAddress: {
      type: String,
      required: true,
      trim: true,
    },
    city: {
      type: String,
      required: true,
      trim: true,
    },
    state: {
      type: String,
      trim: true,
      default: "",
    },
    locality: {
      type: String,
      required: true,
      trim: true,
    },
    propertyArea: {
      type: Number,
      required: true,
      min: 1,
    },
    areaUnit: {
      type: String,
      enum: ["sq.ft", "sq.yd", "sq.m", "acres", "hectares"],
      default: "sq.ft",
    },
    expectedPrice: {
      type: Number,
      required: true,
      min: 0,
    },
    description: {
      type: String,
      required: true,
      trim: true,
    },
    ownershipDetails: {
      type: String,
      required: true,
      trim: true,
    },
    images: [
      {
        url: { type: String, required: true },
        publicId: { type: String, default: "" },
        provider: { type: String, default: "local" },
      },
    ],
    message: {
      type: String,
      trim: true,
      default: "",
    },
    consentAccepted: {
      type: Boolean,
      required: true,
    },
    status: {
      type: String,
      enum: Object.values(SELL_REQUEST_STATUSES),
      default: SELL_REQUEST_STATUSES.NEW,
      index: true,
    },
    inspectionDate: {
      type: Date,
      default: null,
    },
    adminRemarks: {
      type: String,
      trim: true,
      default: "",
    },
    convertedProperty: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Property",
      default: null,
    },
    convertedAt: {
      type: Date,
      default: null,
    },
    convertedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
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
    collection: "sellrequests",
  }
);

const SellRequest = mongoose.model("SellRequest", sellRequestSchema);

export default SellRequest;
