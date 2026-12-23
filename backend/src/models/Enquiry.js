import mongoose from "mongoose";
import { ENQUIRY_STATUSES, ENQUIRY_TYPES } from "../constants/enquiryStatus.js";

const followUpSchema = new mongoose.Schema(
  {
    note: { type: String, required: true, trim: true },
    nextFollowUpDate: { type: Date, default: null },
    statusAtTime: {
      type: String,
      enum: Object.values(ENQUIRY_STATUSES),
      required: true,
    },
    addedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    addedAt: { type: Date, default: Date.now },
  },
  { _id: true }
);

const enquirySchema = new mongoose.Schema(
  {
    enquiryCode: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    fullName: {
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
    enquiryType: {
      type: String,
      enum: ENQUIRY_TYPES,
      required: true,
      index: true,
    },
    preferredLocation: {
      type: String,
      trim: true,
      default: "",
    },
    budgetRange: {
      type: String,
      trim: true,
      default: "",
    },
    property: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Property",
      default: null,
    },
    customer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    message: {
      type: String,
      required: true,
      trim: true,
    },
    consentAccepted: {
      type: Boolean,
      required: true,
    },
    status: {
      type: String,
      enum: Object.values(ENQUIRY_STATUSES),
      default: ENQUIRY_STATUSES.NEW,
      index: true,
    },
    nextFollowUpDate: {
      type: Date,
      default: null,
    },
    followUps: {
      type: [followUpSchema],
      default: [],
    },
    convertedBooking: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Booking",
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
    collection: "enquiries",
  }
);

const Enquiry = mongoose.model("Enquiry", enquirySchema);

export default Enquiry;
