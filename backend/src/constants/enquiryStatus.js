export const ENQUIRY_STATUSES = Object.freeze({
  NEW: "new",
  CONTACTED: "contacted",
  FOLLOW_UP_REQUIRED: "follow_up_required",
  INTERESTED: "interested",
  CONVERTED: "converted",
  CLOSED: "closed",
});

export const ENQUIRY_TYPES = Object.freeze([
  "buy_property",
  "sell_property",
  "rent_property",
  "property_specific",
  "general",
]);

export const SELL_REQUEST_STATUSES = Object.freeze({
  NEW: "new",
  UNDER_REVIEW: "under_review",
  DOCUMENTS_PENDING: "documents_pending",
  INSPECTION_SCHEDULED: "inspection_scheduled",
  APPROVED: "approved",
  REJECTED: "rejected",
  CONVERTED_TO_LISTING: "converted_to_listing",
  CLOSED: "closed",
});

export const SITE_VISIT_STATUSES = Object.freeze({
  REQUESTED: "requested",
  CONFIRMED: "confirmed",
  RESCHEDULED: "rescheduled",
  COMPLETED: "completed",
  CANCELLED: "cancelled",
});
