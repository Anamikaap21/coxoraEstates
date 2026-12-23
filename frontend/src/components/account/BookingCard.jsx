import { Link } from "react-router-dom";
import { ArrowRight, Calendar, MapPin } from "lucide-react";
import { formatCurrency } from "../../utils/formatCurrency";
import { formatDate } from "../../utils/formatDate";
import StatusBadge from "../admin/StatusBadge";

export default function BookingCard({ booking }) {
  const property = booking.property;
  const coverImage =
    property?.coverImage?.url ||
    property?.images?.[0]?.url ||
    "/images/placeholders/property-placeholder.webp";

  const amount =
    booking.quotedAmount ||
    (property?.listingPurpose === "rent"
      ? property?.monthlyRent
      : property?.price);

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-beige bg-white shadow-sm transition hover:border-gold/50 hover:shadow-luxury md:flex-row">
      {/* Property Thumbnail */}
      <div className="relative h-48 w-full shrink-0 overflow-hidden bg-ivory md:h-auto md:w-60">
        <img
          src={coverImage}
          alt={property?.title || "Property"}
          loading="lazy"
          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
        />
        <span className="absolute left-3 top-3 rounded-full bg-charcoal/85 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-gold-light">
          {booking.transactionType}
        </span>
      </div>

      {/* Booking Body */}
      <div className="flex flex-1 flex-col justify-between gap-4 p-5">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-mono text-xs font-semibold text-bronze">
              Ref: {booking.bookingCode}
            </span>
            <StatusBadge status={booking.status} />
          </div>

          <h3 className="font-heading text-lg font-bold text-charcoal">
            {property?.title || "Selected Property"}
          </h3>

          {property && (
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-neutral-600">
              <span className="flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5 text-gold-dark" />
                {property.locality}, {property.city}
              </span>
              {amount > 0 && (
                <span className="font-semibold text-charcoal">
                  {formatCurrency(amount)}
                  {property.listingPurpose === "rent" ? "/mo" : ""}
                </span>
              )}
            </div>
          )}

          <p className="flex items-center gap-1.5 text-xs text-neutral-500">
            <Calendar className="h-3.5 w-3.5 text-gold-dark" />
            Submitted on {formatDate(booking.createdAt)}
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-beige pt-3">
          <span className="text-[11px] text-neutral-500">
            {booking.preferredVisitDate
              ? `Preferred visit: ${formatDate(booking.preferredVisitDate)}`
              : "Tracked by Coxora Estates"}
          </span>

          <Link
            to={`/account/bookings/${booking._id}`}
            className="inline-flex items-center gap-1.5 rounded-lg bg-charcoal px-4 py-2 text-xs font-semibold text-gold-light transition hover:bg-charcoal-light"
          >
            View Details <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </article>
  );
}
