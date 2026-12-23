import Settings from "../models/Settings.js";
import { logAudit } from "./auditService.js";
import { deletePublicImage, processAndUploadPublicImage } from "./storage/storageService.js";

export const getOrCreateSettings = async () => {
  let settings = await Settings.findOne({ key: "global" });
  if (!settings) {
    settings = await Settings.create({ key: "global" });
  }
  return settings;
};

export const getPublicSettings = async () => {
  const settings = await getOrCreateSettings();
  return settings.toPublicJSON();
};

export const updateAdminSettings = async (payload, actor, req) => {
  const settings = await getOrCreateSettings();

  const scalarFields = [
    "companyName",
    "companyTagline",
    "companyDescription",
    "contactPhone",
    "whatsappNumber",
    "supportEmail",
    "officeAddress",
    "businessHours",
    "bookingInstructions",
  ];

  for (const field of scalarFields) {
    if (payload[field] !== undefined) {
      settings[field] = payload[field];
    }
  }

  if (payload.socialLinks) {
    settings.socialLinks = {
      ...settings.socialLinks.toObject(),
      ...payload.socialLinks,
    };
  }
  if (payload.mapLocation) {
    settings.mapLocation = {
      ...settings.mapLocation.toObject(),
      ...payload.mapLocation,
    };
  }
  if (payload.propertySettings) {
    settings.propertySettings = {
      ...settings.propertySettings.toObject(),
      ...payload.propertySettings,
    };
  }

  await settings.save();

  await logAudit({
    actor: actor._id,
    actorRole: actor.role,
    action: "SETTINGS_UPDATED",
    resourceType: "Settings",
    resourceId: settings._id,
    req,
  });

  return settings;
};

export const updateCompanyLogo = async (file, actor, req) => {
  const settings = await getOrCreateSettings();
  const uploaded = await processAndUploadPublicImage(file, "branding");
  const oldLogo = settings.logoUrl;
  settings.logoUrl = uploaded.url;
  await settings.save();

  if (oldLogo && oldLogo.startsWith("/uploads/")) {
    const publicId = oldLogo.replace("/uploads/properties/", "");
    await deletePublicImage({ publicId, provider: "local" }).catch(() => {});
  }

  await logAudit({
    actor: actor._id,
    actorRole: actor.role,
    action: "COMPANY_LOGO_UPDATED",
    resourceType: "Settings",
    resourceId: settings._id,
    req,
  });

  return settings;
};
