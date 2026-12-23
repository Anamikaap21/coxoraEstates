import mongoose from "mongoose";
import {
  AVAILABILITY_STATUSES,
  CONSTRUCTION_STATUSES,
  FURNISHING_STATUSES,
  LISTING_PURPOSES,
  PUBLICATION_STATUSES,
} from "../constants/propertyStatus.js";

const propertyImageSchema = new mongoose.Schema(
  {
    url: { type: String, required: true },
    publicId: { type: String, default: "" },
    provider: { type: String, enum: ["local", "cloudinary"], default: "local" },
    isCover: { type: Boolean, default: false },
    order: { type: Number, default: 0 },
    caption: { type: String, default: "" },
  },
  { _id: true }
);

const propertySchema = new mongoose.Schema(
  {
    propertyCode: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 180,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
      required: true,
      index: true,
    },
    listingPurpose: {
      type: String,
      enum: Object.values(LISTING_PURPOSES),
      required: true,
      index: true,
    },
    shortDescription: {
      type: String,
      required: true,
      trim: true,
      maxlength: 400,
    },
    description: {
      type: String,
      required: true,
      trim: true,
    },
    builderName: {
      type: String,
      trim: true,
      default: "",
    },
    projectName: {
      type: String,
      trim: true,
      default: "",
    },
    price: {
      type: Number,
      default: 0,
      min: 0,
      index: true,
    },
    monthlyRent: {
      type: Number,
      default: 0,
      min: 0,
      index: true,
    },
    securityDeposit: {
      type: Number,
      default: 0,
      min: 0,
    },
    maintenanceCharges: {
      type: Number,
      default: 0,
      min: 0,
    },
    isNegotiable: {
      type: Boolean,
      default: false,
    },
    city: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    state: {
      type: String,
      required: true,
      trim: true,
    },
    locality: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    sector: {
      type: String,
      trim: true,
      default: "",
    },
    fullAddress: {
      type: String,
      required: true,
      trim: true,
    },
    pinCode: {
      type: String,
      trim: true,
      default: "",
    },
    latitude: {
      type: Number,
      default: null,
    },
    longitude: {
      type: Number,
      default: null,
    },
    carpetArea: {
      type: Number,
      default: 0,
      min: 0,
    },
    builtUpArea: {
      type: Number,
      default: 0,
      min: 0,
    },
    areaUnit: {
      type: String,
      enum: ["sq.ft", "sq.yd", "sq.m", "acres", "hectares"],
      default: "sq.ft",
    },
    bedrooms: {
      type: Number,
      default: null,
      min: 0,
    },
    bathrooms: {
      type: Number,
      default: null,
      min: 0,
    },
    balconies: {
      type: Number,
      default: null,
      min: 0,
    },
    floorNumber: {
      type: Number,
      default: null,
    },
    totalFloors: {
      type: Number,
      default: null,
    },
    furnishingStatus: {
      type: String,
      enum: FURNISHING_STATUSES,
      default: "unfurnished",
      index: true,
    },
    propertyFacing: {
      type: String,
      trim: true,
      default: "",
    },
    parkingAvailability: {
      type: String,
      trim: true,
      default: "",
    },
    propertyAge: {
      type: String,
      trim: true,
      default: "",
    },
    constructionStatus: {
      type: String,
      enum: CONSTRUCTION_STATUSES,
      default: "ready_to_move",
    },
    possessionDate: {
      type: Date,
      default: null,
    },
    availableFrom: {
      type: Date,
      default: null,
    },
    leaseDuration: {
      type: String,
      trim: true,
      default: "",
    },
    rentalRules: {
      type: String,
      trim: true,
      default: "",
    },
    commercialSpecs: {
      washrooms: { type: Number, default: null },
      pantry: { type: Boolean, default: false },
      conferenceRoom: { type: Boolean, default: false },
      powerBackupKva: { type: String, default: "" },
    },
    amenities: {
      type: [String],
      default: [],
    },
    reraNumber: {
      type: String,
      trim: true,
      default: "",
    },
    images: {
      type: [propertyImageSchema],
      default: [],
    },
    floorPlan: {
      url: { type: String, default: "" },
      publicId: { type: String, default: "" },
      provider: { type: String, default: "local" },
    },
    videoUrl: {
      type: String,
      trim: true,
      default: "",
    },
    isFeatured: {
      type: Boolean,
      default: false,
      index: true,
    },
    isPremiumProject: {
      type: Boolean,
      default: false,
      index: true,
    },
    publicationStatus: {
      type: String,
      enum: Object.values(PUBLICATION_STATUSES),
      default: PUBLICATION_STATUSES.DRAFT,
      index: true,
    },
    availabilityStatus: {
      type: String,
      enum: Object.values(AVAILABILITY_STATUSES),
      default: AVAILABILITY_STATUSES.AVAILABLE,
      index: true,
    },
    isDeleted: {
      type: Boolean,
      default: false,
      index: true,
    },
    deletedAt: {
      type: Date,
      default: null,
    },
    sourceSellRequest: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "SellRequest",
      default: null,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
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
    collection: "properties",
  }
);

propertySchema.index({
  publicationStatus: 1,
  availabilityStatus: 1,
  listingPurpose: 1,
  isDeleted: 1,
});

propertySchema.index({
  title: "text",
  city: "text",
  locality: "text",
  projectName: "text",
  builderName: "text",
  propertyCode: "text",
});

const Property = mongoose.model("Property", propertySchema);

export default Property;
