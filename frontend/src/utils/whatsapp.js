export const buildWhatsAppUrl = (whatsappNumber, property = null) => {
  const digits = String(whatsappNumber || "").replace(/[^0-9]/g, "");
  if (!digits) return null;

  let text =
    "Hello Coxora Estates, I am interested in your real estate services. Please share more details.";

  if (property) {
    const pageUrl = `${window.location.origin}/properties/${property.slug}`;
    text = `Hello Coxora Estates, I am interested in ${property.title} (Property ID: ${property.propertyCode}). Link: ${pageUrl}`;
  }

  return `https://wa.me/${digits}?text=${encodeURIComponent(text)}`;
};
