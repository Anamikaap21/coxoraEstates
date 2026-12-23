import mongoose from "mongoose";
import { BOOKING_STATUSES } from "../constants/bookingStatus.js";
import { LISTING_PURPOSES } from "../constants/propertyStatus.js";

const bookingSchema = new mongoose.Schema(
  {
    bookingCode: {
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
    property: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Property",
      required: true,
    },
    transactionType: {
      type: String,
      enum: Object.values(LISTING_PURPOSES),
      required: true,
    },
    status: {
      type: String,
      enum: Object.values(BOOKING_STATUSES),
      default: BOOKING_STATUSES.SUBMITTED,
      index: true,
    },
    isActiveRequest: {
      type: Boolean,
      default: true,
    },
    isConfirmedReservation: {
      type: Boolean,
      default: false,
    },
    customerInfo: {
      fullName: { type: String, required: true, trim: true },
      email: { type: String, required: true, lowercase: true, trim: true },
      mobile: { type: String, required: true, trim: true },
      alternateMobile: { type: String, trim: true, default: "" },
      residentialAddress: { type: String, required: true, trim: true },
      city: { type: String, trim: true, default: "" },
      state: { type: String, trim: true, default: "" },
      pinCode: { type: String, trim: true, default: "" },
      occupation: { type: String, trim: true, default: "" },
    },
    requiredDocumentTypes: {
      type: [String],
      default: [],
    },
    documentVerificationStatus: {
      type: String,
      enum: ["pending", "under_review", "verified", "resubmission_required", "rejected"],
      default: "pending",
      index: true,
    },
    preferredVisitDate: {
      type: Date,
      default: null,
    },
    requirements: {
      type: String,
      trim: true,
      default: "",
    },
    message: {
      type: String,
      trim: true,
      default: "",
    },
    consentAccepted: {
      type: Boolean,
      required: true,
    },
    consentAcceptedAt: {
      type: Date,
      required: true,
    },
    quotedAmount: {
      type: Number,
      default: 0,
      min: 0,
    },
    adminNotes: {
      type: String,
      trim: true,
      default: "",
    },
    cancelledBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    cancellationReason: {
      type: String,
      trim: true,
      default: "",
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
    collection: "bookings",
  }
);

bookingSchema.index(
  { property: 1, customer: 1 },
  {
    unique: true,
    partialFilterExpression: { isActiveRequest: true },
  }
);

bookingSchema.index(
  { property: 1 },
  {
    unique: true,
    partialFilterExpression: { isConfirmedReservation: true },
  }
);

const Booking = mongoose.model("Booking", bookingSchema);

export default Booking;
