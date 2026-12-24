import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Bath,
  BedDouble,
  Heart,
  MapPin,
  Maximize2,
  Sparkles,
} from "lucide-react";
import toast from "react-hot-toast";
import useAuth from "../../hooks/useAuth";
import { toggleWishlist } from "../../services/wishlistService";
import { resolveMediaUrl } from "../../utils/constants";
import { formatArea } from "../../utils/formatArea";
import {
  formatPropertyLocation,
  formatPropertyPrice,
  isPropertyBookable,
} from "../../utils/formatCurrency";

const AVAILABILITY_STYLES = {
  available: "bg-emerald-950/80 text-emerald-200 border-emerald-500/40",
  reserved: "bg-amber-950/85 text-amber-200 border-amber-500/40",
  under_process: "bg-amber-950/85 text-amber-200 border-amber-500/40",
  sold: "bg-charcoal/90 text-gold-light border-gold/40",
  rented: "bg-charcoal/90 text-gold-light border-gold/40",
  unavailable: "bg-neutral-800/90 text-neutral-200 border-neutral-500/40",
};

export default function PropertyCard({
  property,
  wishlistedIds = [],
  onWishlistToggle,
}) {
  const { isAuthenticated, isAdmin, openAuthModal } = useAuth();
  const navigate = useNavigate();
  const [saving, setSaving] = useState(false);

  const isSaved = wishlistedIds.includes(property._id);
  const coverImage =
    property.images?.find((i) => i.isCover) || property.images?.[0];
  const imageSrc = coverImage
    ? resolveMediaUrl(coverImage.url)
    : "/images/placeholders/property-placeholder.webp";

  const isBookable = isPropertyBookable(property);
  const isPlot = property.category?.propertyTypeGroup === "plot";
  const isUnassigned = property.listingPurpose === "unassigned";
  const priceLabel = formatPropertyPrice(property);
  const locationLabel = formatPropertyLocation(property);
  const purposeLabel = isUnassigned
    ? "Preview Listing"
    : property.listingPurpose === "rent"
      ? "For Rent"
      : "For Sale";
  const hasArea = Boolean(Number(property.carpetArea || property.builtUpArea || 0));

  const executeWishlistToggle = async () => {
    try {
      setSaving(true);
      const res = await toggleWishlist(property._id);
      toast.success(res.saved ? "Saved to wishlist" : "Removed from wishlist");
      onWishlistToggle?.(property._id, res.saved);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleWishlist = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (isAdmin) {
      toast.error("Please use a customer account to save properties.");
      return;
    }
    if (!isAuthenticated) {
      if (typeof openAuthModal === "function") {
        openAuthModal({
          mode: "login",
          subtitle: `Sign in to save "${property.title}" to your wishlist.`,
          onSuccess: async (authedUser) => {
            if (["admin", "super_admin"].includes(authedUser?.role)) return;
            await executeWishlistToggle();
          },
        });
      } else {
        toast.error("Please log in to save properties to your wishlist.");
        navigate("/login");
      }
      return;
    }
    await executeWishlistToggle();
  };

  const handleBookNow = () => {
    const target = `/account/book-property/${property._id}`;
    if (!isAuthenticated) {
      if (typeof openAuthModal === "function") {
        openAuthModal({
          mode: "login",
          subtitle: `Sign in to submit a booking request for "${property.title}".`,
          returnTo: target,
        });
      } else {
        navigate("/login", { state: { from: target } });
      }
      return;
    }
    navigate(target);
  };

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-beige bg-white shadow-sm transition-all duration-300 hover:-translate-y-1.5 hover:border-gold hover:shadow-luxury">
      <div className="relative h-60 w-full overflow-hidden bg-ivory">
        <Link to={`/properties/${property.slug}`} className="block h-full w-full">
          <img
            src={imageSrc}
            alt={property.title}
            loading="lazy"
            onError={(e) => {
              e.currentTarget.src =
                "/images/placeholders/property-placeholder.webp";
            }}
            className="h-full w-full object-cover opacity-100 transition-transform duration-700 group-hover:scale-105"
          />
        </Link>

        <div className="absolute left-3.5 top-3.5 flex flex-wrap gap-1.5">
          <span className="rounded-full bg-charcoal/90 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-gold-light backdrop-blur-sm">
            {purposeLabel}
          </span>
          {property.isFeatured && (
            <span className="inline-flex items-center gap-1 rounded-full bg-gold px-2.5 py-1 text-[11px] font-semibold text-charcoal shadow-sm">
              <Sparkles className="h-3 w-3" /> Featured
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={handleWishlist}
          disabled={saving}
          aria-label="Toggle wishlist"
          className={`absolute right-3.5 top-3.5 flex h-9 w-9 items-center justify-center rounded-full border backdrop-blur-sm transition ${
            isSaved
              ? "border-gold bg-gold text-charcoal"
              : "border-white/40 bg-charcoal/60 text-white hover:border-gold hover:bg-charcoal"
          }`}
        >
          <Heart className={`h-4 w-4 ${isSaved ? "fill-current" : ""}`} />
        </button>

        <div className="absolute inset-x-3.5 bottom-3 flex items-center justify-between gap-2">
          <span
            className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold capitalize backdrop-blur-sm ${
              AVAILABILITY_STYLES[property.availabilityStatus] ||
              AVAILABILITY_STYLES.available
            }`}
          >
            {property.availabilityStatus?.replace(/_/g, " ")}
          </span>
          <span className="rounded bg-charcoal/75 px-2 py-0.5 font-mono text-[10px] text-neutral-200 backdrop-blur-sm">
            {property.propertyCode}
          </span>
        </div>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="mb-1 flex items-center justify-between gap-2 text-[11px] text-bronze">
          <span className="font-semibold uppercase tracking-[0.16em]">
            {property.category?.name || "Property"}
          </span>
          {coverImage?.isRepresentative ? (
            <span className="rounded bg-ivory px-1.5 py-0.5 text-[10px] font-medium text-neutral-500">
              Representative Image
            </span>
          ) : property.isPreviewListing ? (
            <span className="rounded bg-ivory px-1.5 py-0.5 text-[10px] font-medium text-bronze">
              Details Pending
            </span>
          ) : null}
        </div>

        <Link
          to={`/properties/${property.slug}`}
          className="line-clamp-1 font-heading text-lg font-bold text-charcoal transition group-hover:text-bronze"
        >
          {property.title}
        </Link>

        <p className="mt-1.5 flex items-center gap-1.5 text-xs text-neutral-600">
          <MapPin className="h-3.5 w-3.5 shrink-0 text-gold-dark" />
          <span className="line-clamp-1">{locationLabel}</span>
        </p>

        <div className="mt-4 flex flex-wrap items-center gap-3.5 border-y border-beige/80 py-2.5 text-xs text-neutral-700">
          {!isPlot && property.bedrooms !== null && property.bedrooms !== undefined && (
            <span className="inline-flex items-center gap-1.5">
              <BedDouble className="h-3.5 w-3.5 text-gold-dark" />
              {property.bedrooms} BHK
            </span>
          )}
          {!isPlot && property.bathrooms !== null && property.bathrooms !== undefined && (
            <span className="inline-flex items-center gap-1.5">
              <Bath className="h-3.5 w-3.5 text-gold-dark" />
              {property.bathrooms} Baths
            </span>
          )}
          {hasArea ? (
            <span className="inline-flex items-center gap-1.5">
              <Maximize2 className="h-3.5 w-3.5 text-gold-dark" />
              {formatArea(
                property.carpetArea || property.builtUpArea,
                property.areaUnit
              )}
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 text-neutral-500">
              <Maximize2 className="h-3.5 w-3.5 text-gold-dark" />
              Details Coming Soon
            </span>
          )}
        </div>

        <div className="mt-auto pt-4">
          <div className="mb-3.5 flex items-baseline justify-between">
            <div>
              <span className="font-heading text-xl font-bold text-charcoal">
                {priceLabel}
              </span>
              {property.listingPurpose === "rent" && Number(property.monthlyRent || 0) > 0 && (
                <span className="text-xs text-neutral-500"> / month</span>
              )}
            </div>
            {property.isNegotiable && priceLabel !== "Price on Request" && (
              <span className="text-[11px] font-medium text-bronze">
                Negotiable
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 gap-2 min-[360px]:grid-cols-2 sm:gap-2.5">
            <Link
              to={`/properties/${property.slug}`}
              className="inline-flex items-center justify-center rounded-lg border border-beige bg-ivory px-3 py-2.5 text-xs font-semibold text-charcoal transition hover:border-gold hover:bg-beige/50"
            >
              View Details
            </Link>
            {isBookable && !isAdmin ? (
              <button
                type="button"
                onClick={handleBookNow}
                className="inline-flex items-center justify-center rounded-lg bg-gold px-3 py-2.5 text-xs font-semibold text-charcoal transition hover:bg-gold-muted"
              >
                Book Property
              </button>
            ) : (
              <Link
                to={`/properties/${property.slug}`}
                className="inline-flex items-center justify-center rounded-lg bg-charcoal px-3 py-2.5 text-xs font-semibold text-ivory transition hover:bg-charcoal-light"
              >
                {property.isPreviewListing ? "Enquire / Visit" : "Explore"}
              </Link>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}
