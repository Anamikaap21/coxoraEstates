import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  Building2,
  Calendar,
  Heart,
  MapPin,
  MessageCircle,
  Share2,
  ShieldCheck,
} from "lucide-react";
import toast from "react-hot-toast";
import StatusBadge from "../../components/admin/StatusBadge";
import Button from "../../components/common/Button";
import Loader from "../../components/common/Loader";
import Modal from "../../components/common/Modal";
import EnquiryForm from "../../components/forms/EnquiryForm";
import SiteVisitForm from "../../components/forms/SiteVisitForm";
import PropertyAmenities from "../../components/property/PropertyAmenities";
import PropertyGallery from "../../components/property/PropertyGallery";
import PropertyGrid from "../../components/property/PropertyGrid";
import PropertyMap from "../../components/property/PropertyMap";
import { useSettings } from "../../context/SettingsContext";
import useAuth from "../../hooks/useAuth";
import { getPropertyBySlug } from "../../services/propertyService";
import { getMyWishlist, toggleWishlist } from "../../services/wishlistService";
import { resolveMediaUrl } from "../../utils/constants";
import { formatArea } from "../../utils/formatArea";
import { formatCurrency } from "../../utils/formatCurrency";
import { buildWhatsAppUrl } from "../../utils/whatsapp";

export default function PropertyDetails() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated, isAdmin, openAuthModal } = useAuth();
  const { settings } = useSettings();

  const [property, setProperty] = useState(null);
  const [related, setRelated] = useState([]);
  const [wishlistedIds, setWishlistedIds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [visitModalOpen, setVisitModalOpen] = useState(false);
  const [enquiryModalOpen, setEnquiryModalOpen] = useState(false);

  useEffect(() => {
    setLoading(true);
    getPropertyBySlug(slug)
      .then((data) => {
        setProperty(data.property);
        setRelated(data.relatedProperties || []);
        document.title = `${data.property.title} | Coxora Estates`;
      })
      .catch(() => setProperty(null))
      .finally(() => setLoading(false));
  }, [slug]);

  useEffect(() => {
    if (isAuthenticated && !isAdmin) {
      getMyWishlist()
        .then((items) => setWishlistedIds(items.map((i) => i.property?._id)))
        .catch(() => {});
    } else {
      setWishlistedIds([]);
    }
  }, [isAuthenticated, isAdmin]);

  if (loading) return <Loader fullScreen label="Loading property dossier..." />;

  if (!property) {
    return (
      <div className="cx-container py-20 text-center">
        <h1 className="font-heading text-3xl font-bold text-charcoal">
          Property Not Found
        </h1>
        <p className="mt-2 text-sm text-neutral-600">
          This listing may have been unpublished or moved.
        </p>
        <Link
          to="/properties"
          className="mt-6 inline-block rounded-lg bg-gold px-5 py-2.5 text-sm font-semibold text-charcoal"
        >
          Browse Available Properties
        </Link>
      </div>
    );
  }

  const isAvailable = property.availabilityStatus === "available";
  const isRent = property.listingPurpose === "rent";
  const isPlot = property.category?.propertyTypeGroup === "plot";
  const isSaved = wishlistedIds.includes(property._id);
  const whatsappUrl = buildWhatsAppUrl(settings.whatsappNumber, property);

  const handleBookClick = () => {
    if (isAdmin) {
      toast.error("Please use a customer account to book a property.");
      return;
    }
    const target = `/account/book-property/${property._id}`;
    if (!isAuthenticated) {
      openAuthModal({
        mode: "login",
        subtitle: `Sign in to submit a booking request for "${property.title}".`,
        returnTo: target,
      });
      return;
    }
    navigate(target);
  };

  const executeWishlistToggle = async () => {
    try {
      const res = await toggleWishlist(property._id);
      setWishlistedIds((prev) =>
        res.saved ? [...prev, property._id] : prev.filter((id) => id !== property._id)
      );
      toast.success(res.saved ? "Saved to wishlist" : "Removed from wishlist");
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleWishlist = async () => {
    if (isAdmin) {
      toast.error("Please use a customer account to save properties.");
      return;
    }
    if (!isAuthenticated) {
      openAuthModal({
        mode: "login",
        subtitle: `Sign in to save "${property.title}" to your wishlist.`,
        onSuccess: async (authedUser) => {
          if (["admin", "super_admin"].includes(authedUser?.role)) return;
          await executeWishlistToggle();
        },
      });
      return;
    }
    await executeWishlistToggle();
  };

  const handleShare = async () => {
    try {
      if (navigator.share) {
        await navigator.share({
          title: property.title,
          url: window.location.href,
        });
      } else {
        await navigator.clipboard.writeText(window.location.href);
        toast.success("Property link copied to clipboard");
      }
    } catch {
      // User dismissed share sheet
    }
  };

  const specs = [
    { label: "Property ID", value: property.propertyCode },
    { label: "Category", value: property.category?.name },
    { label: "Purpose", value: isRent ? "For Rent" : "For Sale" },
    {
      label: "Carpet Area",
      value: formatArea(property.carpetArea, property.areaUnit),
    },
    {
      label: "Built-Up Area",
      value: formatArea(property.builtUpArea, property.areaUnit),
    },
    !isPlot &&
      property.bedrooms !== null && { label: "Bedrooms", value: property.bedrooms },
    !isPlot &&
      property.bathrooms !== null && {
        label: "Bathrooms",
        value: property.bathrooms,
      },
    !isPlot &&
      property.balconies !== null && {
        label: "Balconies",
        value: property.balconies,
      },
    !isPlot && {
      label: "Furnishing",
      value: property.furnishingStatus?.replace(/_/g, " "),
    },
    property.propertyFacing && { label: "Facing", value: property.propertyFacing },
    property.parkingAvailability && {
      label: "Parking",
      value: property.parkingAvailability,
    },
    property.constructionStatus && {
      label: "Status",
      value: property.constructionStatus?.replace(/_/g, " "),
    },
    property.builderName && { label: "Builder", value: property.builderName },
    property.projectName && { label: "Project", value: property.projectName },
    property.reraNumber && { label: "RERA ID", value: property.reraNumber },
    isRent &&
      property.leaseDuration && {
        label: "Lease Duration",
        value: property.leaseDuration,
      },
  ].filter(Boolean);

  return (
    <div className="py-10 sm:py-14">
      <div className="cx-container space-y-10">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="rounded-full bg-charcoal px-3 py-1 text-xs font-semibold uppercase text-gold-light">
                {isRent ? "For Rent" : "For Sale"}
              </span>
              <StatusBadge status={property.availabilityStatus} />
              <span className="font-mono text-xs text-neutral-500">
                {property.propertyCode}
              </span>
            </div>

            <h1 className="mt-3 font-heading text-3xl font-bold text-charcoal sm:text-4xl">
              {property.title}
            </h1>
            <p className="mt-2 flex items-center gap-1.5 text-sm text-neutral-600">
              <MapPin className="h-4 w-4 text-gold-dark" />
              {property.locality}, {property.city}, {property.state}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button variant="outline" size="sm" onClick={handleWishlist}>
              <Heart className={`h-4 w-4 ${isSaved ? "fill-current text-gold-dark" : ""}`} />
              {isSaved ? "Saved" : "Wishlist"}
            </Button>
            <Button variant="ghost" size="sm" onClick={handleShare}>
              <Share2 className="h-4 w-4" /> Share
            </Button>
          </div>
        </div>

        <div className="grid gap-8 lg:grid-cols-12">
          <div className="space-y-8 lg:col-span-8">
            <PropertyGallery images={property.images} title={property.title} />

            <div className="rounded-2xl border border-beige bg-white p-6">
              <h2 className="font-heading text-2xl font-semibold text-charcoal">
                Property Overview
              </h2>
              <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-neutral-700">
                {property.description}
              </p>
            </div>

            <div className="rounded-2xl border border-beige bg-white p-6">
              <h2 className="mb-4 font-heading text-2xl font-semibold text-charcoal">
                Specifications
              </h2>
              <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3">
                {specs.map((spec) => (
                  <div
                    key={spec.label}
                    className="rounded-xl border border-beige/70 bg-ivory/70 p-3.5"
                  >
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-bronze">
                      {spec.label}
                    </p>
                    <p className="mt-1 text-sm font-semibold capitalize text-charcoal">
                      {spec.value || "—"}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <PropertyAmenities amenities={property.amenities} />

            {property.floorPlan?.url && (
              <div className="rounded-2xl border border-beige bg-white p-6">
                <h3 className="mb-4 font-heading text-xl font-semibold text-charcoal">
                  Floor Plan
                </h3>
                <img
                  src={resolveMediaUrl(property.floorPlan.url)}
                  alt="Property floor plan"
                  className="max-h-96 w-full rounded-xl object-contain"
                />
              </div>
            )}

            <PropertyMap
              fullAddress={property.fullAddress}
              city={property.city}
              locality={property.locality}
              latitude={property.latitude}
              longitude={property.longitude}
            />
          </div>

          <aside className="space-y-6 lg:col-span-4">
            <div className="sticky top-24 rounded-2xl border border-gold/50 bg-white p-6 shadow-luxury">
              <p className="text-xs font-semibold uppercase tracking-wider text-bronze">
                {isRent ? "Monthly Lease" : "Offering Price"}
              </p>
              <div className="mt-1 flex items-baseline gap-2">
                <span className="font-heading text-3xl font-bold text-charcoal">
                  {formatCurrency(isRent ? property.monthlyRent : property.price)}
                </span>
                {isRent && <span className="text-xs text-neutral-500">/ month</span>}
              </div>

              {isRent && (
                <div className="mt-3 space-y-1 text-xs text-neutral-600">
                  <p>
                    Security Deposit:{" "}
                    <strong className="text-charcoal">
                      {formatCurrency(property.securityDeposit)}
                    </strong>
                  </p>
                  {property.maintenanceCharges > 0 && (
                    <p>
                      Maintenance:{" "}
                      <strong className="text-charcoal">
                        {formatCurrency(property.maintenanceCharges)} / mo
                      </strong>
                    </p>
                  )}
                </div>
              )}

              <div className="mt-6 space-y-3">
                {isAvailable ? (
                  <Button
                    onClick={handleBookClick}
                    className="w-full"
                    size="lg"
                  >
                    <Building2 className="h-4 w-4" /> Book Property
                  </Button>
                ) : (
                  <div className="rounded-xl border border-beige bg-ivory p-3 text-center text-xs font-semibold text-neutral-600">
                    Currently{" "}
                    {property.availabilityStatus?.replace(/_/g, " ")} — Bookings disabled
                  </div>
                )}

                <Button
                  variant="dark"
                  className="w-full"
                  onClick={() => setVisitModalOpen(true)}
                >
                  <Calendar className="h-4 w-4" /> Schedule Site Visit
                </Button>

                <Button
                  variant="outline"
                  className="w-full"
                  onClick={() => setEnquiryModalOpen(true)}
                >
                  Enquire Now
                </Button>

                {whatsappUrl && (
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#1E8E5A] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#19784B]"
                  >
                    <MessageCircle className="h-4 w-4" /> WhatsApp About Property
                  </a>
                )}
              </div>

              <div className="mt-6 flex items-start gap-2.5 rounded-xl bg-ivory p-3.5 text-xs text-neutral-600">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-gold-dark" />
                <span>
                  Managed directly by Coxora Estates. Zero broker fees. Submitting a booking request initiates verification and does not auto-reserve the property.
                </span>
              </div>
            </div>
          </aside>
        </div>

        {related.length > 0 && (
          <section className="border-t border-beige pt-12">
            <h2 className="mb-6 font-heading text-2xl font-bold text-charcoal">
              Similar Verified Properties
            </h2>
            <PropertyGrid
              properties={related}
              wishlistedIds={wishlistedIds}
            />
          </section>
        )}
      </div>

      <Modal
        isOpen={visitModalOpen}
        onClose={() => setVisitModalOpen(false)}
        title={`Schedule Site Visit — ${property.propertyCode}`}
      >
        <SiteVisitForm
          propertyId={property._id}
          onSuccess={() => setVisitModalOpen(false)}
        />
      </Modal>

      <Modal
        isOpen={enquiryModalOpen}
        onClose={() => setEnquiryModalOpen(false)}
        title={`Enquire About ${property.title}`}
      >
        <EnquiryForm propertyId={property._id} />
      </Modal>
    </div>
  );
}
