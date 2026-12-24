export const OFFICIAL_CONTACT_PHONE = "+91 9528621934";
export const OFFICIAL_WHATSAPP_NUMBER = "+91 9528621934";
export const OFFICIAL_WHATSAPP_BASE_URL = "https://wa.me/919528621934";
export const OFFICIAL_TEL_HREF = "tel:+919528621934";
export const DEFAULT_WHATSAPP_MESSAGE =
  "Hello Coxora Estates, I am interested in your properties. Please share more details.";

export const buildWhatsAppUrl = (whatsappNumber, property = null) => {
  const digits = String(whatsappNumber || "").replace(/[^0-9]/g, "");
  if (!digits) return null;

  let text = DEFAULT_WHATSAPP_MESSAGE;

  if (property?.title) {
    const pageUrl =
      typeof window !== "undefined" && property.slug
        ? `${window.location.origin}/properties/${property.slug}`
        : "";
    const codePart = property.propertyCode
      ? ` (Property ID: ${property.propertyCode})`
      : "";
    const linkPart = pageUrl ? ` Link: ${pageUrl}` : "";
    text = `Hello Coxora Estates, I am interested in ${property.title}${codePart}. Please share more details.${linkPart}`;
  }

  return `https://wa.me/${digits}?text=${encodeURIComponent(text)}`;
};

export const buildTelHref = (phoneNumber) => {
  const cleaned = String(phoneNumber || "").replace(/[^\d+]/g, "");
  if (!cleaned) return null;
  if (cleaned.startsWith("+")) return `tel:${cleaned}`;
  if (cleaned.length === 10) return `tel:+91${cleaned}`;
  return `tel:+${cleaned}`;
};

export const getDisplayPhone = (phoneNumber) => {
  const trimmed = String(phoneNumber || "").trim();
  return trimmed || OFFICIAL_CONTACT_PHONE;
};
