export const LISTING_PURPOSES = Object.freeze({
  SALE: "sale",
  RENT: "rent",
});

export const PUBLICATION_STATUSES = Object.freeze({
  DRAFT: "draft",
  PUBLISHED: "published",
  UNPUBLISHED: "unpublished",
  ARCHIVED: "archived",
});

export const AVAILABILITY_STATUSES = Object.freeze({
  AVAILABLE: "available",
  RESERVED: "reserved",
  UNDER_PROCESS: "under_process",
  SOLD: "sold",
  RENTED: "rented",
  UNAVAILABLE: "unavailable",
});

export const FURNISHING_STATUSES = Object.freeze([
  "unfurnished",
  "semi_furnished",
  "fully_furnished",
]);

export const CONSTRUCTION_STATUSES = Object.freeze([
  "ready_to_move",
  "under_construction",
  "new_launch",
  "resale",
]);
