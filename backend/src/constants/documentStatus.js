export const DOCUMENT_STATUSES = Object.freeze({
  PENDING: "pending",
  UNDER_REVIEW: "under_review",
  VERIFIED: "verified",
  REJECTED: "rejected",
  RESUBMISSION_REQUIRED: "resubmission_required",
});

export const DOCUMENT_TYPES = Object.freeze([
  "identity_proof",
  "pan_card",
  "address_proof",
  "photograph",
  "income_proof",
  "ownership_proof",
  "sale_deed",
  "title_deed",
  "property_tax_receipt",
  "rental_agreement",
  "other",
]);
