import mongoose from "mongoose";

const settingsSchema = new mongoose.Schema(
  {
    key: {
      type: String,
      default: "global",
      unique: true,
    },
    companyName: {
      type: String,
      default: "Coxora Estates",
      trim: true,
    },
    companyTagline: {
      type: String,
      default: "Direct Luxury & Verified Real Estate",
      trim: true,
    },
    companyDescription: {
      type: String,
      default:
        "Coxora Estates directly curates, verifies, and manages residential and commercial real estate transactions with transparency and dedicated concierge care.",
      trim: true,
    },
    logoUrl: {
      type: String,
      default: "/logo.jpg",
    },
    contactPhone: {
      type: String,
      default: "+91 9528621934",
      trim: true,
    },
    whatsappNumber: {
      type: String,
      default: "+91 9528621934",
      trim: true,
    },
    supportEmail: {
      type: String,
      default: "",
      trim: true,
      lowercase: true,
    },
    officeAddress: {
      type: String,
      default: "",
      trim: true,
    },
    businessHours: {
      type: String,
      default: "Mon - Sat: 9:30 AM - 7:00 PM",
      trim: true,
    },
    socialLinks: {
      instagram: { type: String, default: "" },
      linkedin: { type: String, default: "" },
      facebook: { type: String, default: "" },
      youtube: { type: String, default: "" },
    },
    mapLocation: {
      latitude: { type: Number, default: null },
      longitude: { type: Number, default: null },
      googleMapsLink: { type: String, default: "" },
      embedUrl: { type: String, default: "" },
    },
    bookingInstructions: {
      type: String,
      default:
        "Submitting a booking request initiates a dedicated review by the Coxora Estates team. A request does not guarantee reservation or ownership until documents are verified and formal confirmation is issued.",
    },
    propertySettings: {
      defaultCurrency: { type: String, default: "INR" },
      defaultAreaUnit: { type: String, default: "sq.ft" },
      reservationExpiryHours: { type: Number, default: 72 },
      documentRetentionDays: { type: Number, default: 365 },
    },
    websiteContent: {
      heroHeading: {
        type: String,
        default: "Discover Exceptional Properties. Experience Extraordinary Living.",
      },
      heroSubheading: {
        type: String,
        default:
          "Find your perfect home, investment, or rental with Coxora Estates — your trusted destination for premium real estate.",
      },
      aboutHeadline: {
        type: String,
        default: "Direct, Transparent Real Estate Advisory & Ownership",
      },
      aboutStory: {
        type: String,
        default:
          "Coxora Estates operates without third-party brokers or unverified intermediaries. Every property in our portfolio is directly evaluated, documented, and presented by our in-house team.",
      },
      aboutMission: {
        type: String,
        default:
          "To deliver architectural excellence, verified titles, and seamless buying, selling, and rental experiences under one trusted roof.",
      },
      privacyPolicyText: {
        type: String,
        default:
          "Coxora Estates collects only the personal and transaction information required to evaluate property enquiries, site visits, bookings, selling requests, and legally permitted document verification. Sensitive documents are stored in encrypted private storage and accessed exclusively by authorized personnel.",
      },
      termsText: {
        type: String,
        default:
          "All property listings on Coxora Estates are managed directly by Coxora Estates. Submitting a booking request, site visit request, or selling request does not automatically reserve a property or constitute a final sale or lease agreement.",
      },
    },
  },
  {
    timestamps: true,
    collection: "settings",
  }
);

settingsSchema.methods.toPublicJSON = function () {
  return {
    companyName: this.companyName,
    companyTagline: this.companyTagline,
    companyDescription: this.companyDescription,
    logoUrl: this.logoUrl,
    contactPhone: this.contactPhone,
    whatsappNumber: this.whatsappNumber,
    supportEmail: this.supportEmail,
    officeAddress: this.officeAddress,
    businessHours: this.businessHours,
    socialLinks: this.socialLinks,
    mapLocation: this.mapLocation,
    bookingInstructions: this.bookingInstructions,
    propertySettings: {
      defaultCurrency: this.propertySettings?.defaultCurrency || "INR",
      defaultAreaUnit: this.propertySettings?.defaultAreaUnit || "sq.ft",
    },
    websiteContent: this.websiteContent,
  };
};

const Settings = mongoose.model("Settings", settingsSchema);

export default Settings;
