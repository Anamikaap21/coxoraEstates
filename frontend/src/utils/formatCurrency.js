export const formatCurrency = (amount, currency = "INR") => {
  const num = Number(amount || 0);
  if (Number.isNaN(num)) return "₹0";

  if (currency === "INR") {
    if (num >= 10000000) {
      return `₹${(num / 10000000).toFixed(2).replace(/\.00$/, "")} Cr`;
    }
    if (num >= 100000) {
      return `₹${(num / 100000).toFixed(2).replace(/\.00$/, "")} Lac`;
    }
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(num);
  }

  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(num);
};

export const formatExactCurrency = (amount, currency = "INR") => {
  const num = Number(amount || 0);
  return new Intl.NumberFormat(currency === "INR" ? "en-IN" : "en-US", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(num);
};

export const formatPropertyPrice = (property) => {
  if (!property) return "Price on Request";
  const isRent = property.listingPurpose === "rent";
  const raw = isRent ? property.monthlyRent : property.price;
  const num = Number(raw || 0);
  if (!num || Number.isNaN(num) || property.listingPurpose === "unassigned") {
    return "Price on Request";
  }
  return formatCurrency(num);
};

export const formatPropertyLocation = (property) => {
  if (!property) return "Location to be Updated";
  const parts = [property.locality, property.city].filter((v) => v && String(v).trim());
  return parts.length > 0 ? parts.join(", ") : "Location to be Updated";
};

export const isPropertyBookable = (property) => {
  if (!property) return false;
  if (property.availabilityStatus !== "available") return false;
  if (property.isPreviewListing) return false;
  if (property.listingPurpose === "unassigned") return false;
  const priceVal =
    property.listingPurpose === "rent" ? property.monthlyRent : property.price;
  return Number(priceVal || 0) > 0;
};
