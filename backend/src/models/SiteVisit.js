import mongoose from "mongoose";
import { SITE_VISIT_STATUSES } from "../constants/enquiryStatus.js";

const siteVisitSchema = new mongoose.Schema(
  {
    visitCode: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    customer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
      index: true,
    },
    property: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Property",
      required: true,
      index: true,
    },
    visitorName: {
      type: String,
      required: true,
      trim: true,
    },
    visitorEmail: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
    },
    visitorMobile: {
      type: String,
      required: true,
      trim: true,
    },
    preferredDate: {
      type: Date,
      required: true,
      index: true,
    },
    preferredTime: {
      type: String,
      required: true,
      trim: true,
    },
    message: {
      type: String,
      trim: true,
      default: "",
    },
    status: {
      type: String,
      enum: Object.values(SITE_VISIT_STATUSES),
      default: SITE_VISIT_STATUSES.REQUESTED,
      index: true,
    },
    adminRemarks: {
      type: String,
      trim: true,
      default: "",
    },
    updatedBy: {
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
    collection: "sitevisits",
  }
);

const SiteVisit = mongoose.model("SiteVisit", siteVisitSchema);

export default SiteVisit;
