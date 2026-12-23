const COLOR_MAP = {
  published: "bg-emerald-50 text-emerald-800 border-emerald-200",
  available: "bg-emerald-50 text-emerald-800 border-emerald-200",
  verified: "bg-emerald-50 text-emerald-800 border-emerald-200",
  documents_verified: "bg-emerald-50 text-emerald-800 border-emerald-200",
  confirmed: "bg-emerald-50 text-emerald-800 border-emerald-200",
  completed: "bg-charcoal text-gold-light border-charcoal",
  approved: "bg-emerald-50 text-emerald-800 border-emerald-200",
  converted_to_listing: "bg-charcoal text-gold-light border-charcoal",
  converted: "bg-emerald-50 text-emerald-800 border-emerald-200",
  active: "bg-emerald-50 text-emerald-800 border-emerald-200",

  draft: "bg-neutral-100 text-neutral-700 border-neutral-300",
  unpublished: "bg-neutral-100 text-neutral-700 border-neutral-300",
  archived: "bg-neutral-200 text-neutral-700 border-neutral-300",
  closed: "bg-neutral-200 text-neutral-700 border-neutral-300",

  submitted: "bg-amber-50 text-amber-800 border-amber-200",
  pending: "bg-amber-50 text-amber-800 border-amber-200",
  document_verification_pending: "bg-amber-50 text-amber-800 border-amber-200",
  new: "bg-amber-50 text-amber-800 border-amber-200",
  requested: "bg-amber-50 text-amber-800 border-amber-200",
  under_review: "bg-amber-50 text-amber-800 border-amber-200",
  reserved: "bg-amber-50 text-amber-800 border-amber-200",
  rescheduled: "bg-amber-50 text-amber-800 border-amber-200",
  on_hold: "bg-amber-100 text-amber-900 border-amber-300",

  rejected: "bg-red-50 text-red-700 border-red-200",
  cancelled: "bg-red-50 text-red-700 border-red-200",
  resubmission_required: "bg-orange-50 text-orange-800 border-orange-200",
  document_resubmission_required: "bg-orange-50 text-orange-800 border-orange-200",
  sold: "bg-charcoal text-ivory border-charcoal",
  rented: "bg-charcoal text-ivory border-charcoal",
};

export default function StatusBadge({ status }) {
  const key = String(status || "").toLowerCase();
  const classes =
    COLOR_MAP[key] || "bg-ivory text-charcoal border-beige";

  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold capitalize ${classes}`}
    >
      {key.replace(/_/g, " ") || "—"}
    </span>
  );
}
