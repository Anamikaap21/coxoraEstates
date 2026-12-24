export const API_BASE_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api";

export const SERVER_BASE_URL = API_BASE_URL.replace(/\/api\/?$/, "");

export const resolveMediaUrl = (url) => {
  if (!url) return "";
  if (/^https?:\/\//i.test(url) || url.startsWith("data:") || url.startsWith("blob:")) {
    return url;
  }
  if (url.startsWith("/uploads/")) {
    return `${SERVER_BASE_URL}${url}`;
  }
  return url;
};

export const LISTING_PURPOSES = [
  { value: "unassigned", label: "Pending / Unassigned" },
  { value: "sale", label: "Buy / Sale" },
  { value: "rent", label: "Rent / Lease" },
];

export const ROOM_TAG_OPTIONS = [
  { value: "exterior", label: "Building Exterior" },
  { value: "living_room", label: "Living Room" },
  { value: "master_bedroom", label: "Master Bedroom" },
  { value: "other_bedroom", label: "Other Bedroom" },
  { value: "bedroom", label: "Bedroom" },
  { value: "kitchen", label: "Kitchen" },
  { value: "bathroom", label: "Bathroom" },
  { value: "balcony", label: "Balcony" },
  { value: "entrance_corridor", label: "Entrance Corridor" },
  { value: "floor_plan", label: "Floor Plan" },
  { value: "other", label: "General / Other" },
];

export const SPECIFICATION_STATUS_OPTIONS = [
  { value: "draft", label: "Draft (Pending Confirmation)" },
  { value: "pending_confirmation", label: "Pending Confirmation" },
  { value: "confirmed", label: "Confirmed" },
];

export const PUBLICATION_STATUSES = [
  { value: "draft", label: "Draft" },
  { value: "published", label: "Published" },
  { value: "unpublished", label: "Unpublished" },
  { value: "archived", label: "Archived" },
];

export const AVAILABILITY_STATUSES = [
  { value: "available", label: "Available" },
  { value: "reserved", label: "Reserved" },
  { value: "under_process", label: "Under Process" },
  { value: "sold", label: "Sold" },
  { value: "rented", label: "Rented" },
  { value: "unavailable", label: "Unavailable" },
];

export const FURNISHING_OPTIONS = [
  { value: "unfurnished", label: "Unfurnished" },
  { value: "semi_furnished", label: "Semi-Furnished" },
  { value: "fully_furnished", label: "Fully Furnished" },
];

export const CONSTRUCTION_OPTIONS = [
  { value: "ready_to_move", label: "Ready to Move" },
  { value: "under_construction", label: "Under Construction" },
  { value: "new_launch", label: "New Launch" },
  { value: "resale", label: "Resale" },
];

export const COMMON_AMENITIES = [
  "24x7 Security",
  "Clubhouse",
  "Swimming Pool",
  "Gymnasium",
  "Landscaped Gardens",
  "Power Backup",
  "Covered Parking",
  "EV Charging",
  "Elevator",
  "Intercom",
  "Rainwater Harvesting",
  "Children's Play Area",
  "Modular Kitchen",
  "Air Conditioning",
  "CCTV Surveillance",
  "Vastu Compliant",
];

export const BOOKING_STATUS_FLOW = [
  "submitted",
  "under_review",
  "document_verification_pending",
  "documents_verified",
  "document_resubmission_required",
  "site_visit_scheduled",
  "agreement_pending",
  "payment_pending",
  "confirmed",
  "completed",
  "on_hold",
  "rejected",
  "cancelled",
];

export const DOCUMENT_TYPE_LABELS = {
  identity_proof: "Government-Accepted Identity Proof",
  pan_card: "PAN Card",
  address_proof: "Address Proof",
  photograph: "Passport-Size Photograph",
  income_proof: "Income / Employment Proof",
  ownership_proof: "Property Ownership Proof",
  sale_deed: "Sale Deed",
  title_deed: "Title Deed",
  property_tax_receipt: "Property Tax Receipt",
  rental_agreement: "Rental Agreement Document",
  other: "Supporting Document",
};
