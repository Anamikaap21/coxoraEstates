import mongoose from "mongoose";

const bannerSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    subtitle: {
      type: String,
      trim: true,
      default: "",
    },
    ctaLabel: {
      type: String,
      trim: true,
      default: "Explore Properties",
    },
    ctaLink: {
      type: String,
      trim: true,
      default: "/properties",
    },
    image: {
      url: { type: String, required: true },
      publicId: { type: String, default: "" },
      provider: { type: String, default: "local" },
    },
    displayOrder: {
      type: Number,
      default: 0,
    },
    isActive: {
      type: Boolean,
      default: true,
      index: true,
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
    collection: "banners",
  }
);

const Banner = mongoose.model("Banner", bannerSchema);

export default Banner;
