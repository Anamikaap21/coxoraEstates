import { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  AlertCircle,
  Building2,
  Calendar,
  ChevronDown,
  ChevronUp,
  Expand,
  Heart,
  Layers,
  MapPin,
  Phone,
  RotateCcw,
  Share2,
  ShieldCheck,
  X,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import toast from "react-hot-toast";
import StatusBadge from "../../components/admin/StatusBadge";
import Button from "../../components/common/Button";
import { WhatsAppContactLink } from "../../components/common/ContactLinks";
import Loader from "../../components/common/Loader";
import Modal from "../../components/common/Modal";
import WhatsAppIcon from "../../components/common/WhatsAppIcon";
import EnquiryForm from "../../components/forms/EnquiryForm";
import SiteVisitForm from "../../components/forms/SiteVisitForm";
import PropertyAmenities from "../../components/property/PropertyAmenities";
import PropertyGallery from "../../components/property/PropertyGallery";
import PropertyGrid from "../../components/property/PropertyGrid";
import PropertyMap from "../../components/property/PropertyMap";
import { useSettings } from "../../context/SettingsContext";
import useAuth from "../../hooks/useAuth";
import useModalBehavior from "../../hooks/useModalBehavior";
import { getPropertyBySlug } from "../../services/propertyService";
import { getMyWishlist, toggleWishlist } from "../../services/wishlistService";
import { resolveMediaUrl } from "../../utils/constants";
import { formatArea } from "../../utils/formatArea";
import {
  formatCurrency,
  formatPropertyLocation,
  formatPropertyPrice,
  isPropertyBookable,
} from "../../utils/formatCurrency";
import {
  buildTelHref,
  buildWhatsAppUrl,
  OFFICIAL_TEL_HREF,
} from "../../utils/whatsapp";

export default function PropertyDetails() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated, isAdmin, openAuthModal } = useAuth();
  const { settings, setActiveProperty } = useSettings();

  const [property, setProperty] = useState(null);
  const [related, setRelated] = useState([]);
  const [wishlistedIds, setWishlistedIds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [visitModalOpen, setVisitModalOpen] = useState(false);
  const [enquiryModalOpen, setEnquiryModalOpen] = useState(false);
  const [openSpecKeys, setOpenSpecKeys] = useState({});
  const [floorPlanOpen, setFloorPlanOpen] = useState(false);
  const [floorPlanZoom, setFloorPlanZoom] = useState(1);
  const floorPlanModalRef = useRef(null);

  useModalBehavior({
    isOpen: floorPlanOpen,
    onClose: () => {
      setFloorPlanOpen(false);
      setFloorPlanZoom(1);
    },
    containerRef: floorPlanModalRef,
  });

  useEffect(() => {
    setLoading(true);
    getPropertyBySlug(slug)
      .then((data) => {
        setProperty(data.property);
        setActiveProperty(data.property);
        setRelated(data.relatedProperties || []);
        const initialOpen = {};
        (data.property?.technicalSpecifications || []).forEach((s, i) => {
          initialOpen[s.key || s._id || i] = i < 4;
        });
        setOpenSpecKeys(initialOpen);
        document.title = `${data.property.title} | Coxora Estates`;
      })
      .catch(() => {
        setProperty(null);
        setActiveProperty(null);
      })
      .finally(() => setLoading(false));

    return () => setActiveProperty(null);
  }, [slug, setActiveProperty]);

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

  const isBookable = isPropertyBookable(property);
  const isRent = property.listingPurpose === "rent";
  const isUnassigned = property.listingPurpose === "unassigned";
  const isPlot = property.category?.propertyTypeGroup === "plot";
  const isSaved = wishlistedIds.includes(property._id);
  const whatsappUrl = buildWhatsAppUrl(
    settings.whatsappNumber || settings.contactPhone,
    property
  );
  const telHref = buildTelHref(settings.contactPhone) || OFFICIAL_TEL_HREF;
  const priceLabel = formatPropertyPrice(property);
  const locationLabel = formatPropertyLocation(property);
  const hasLocation = locationLabel !== "Location to be Updated";
  const techSpecs = property.technicalSpecifications || [];
  const extraSpecs = property.extraSpecifications || { items: [], note: "" };
  const roomDetails = property.roomDetails || [];

  const toggleSpec = (key) => {
    setOpenSpecKeys((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const getRoomImages = (roomKey) => {
    const imgs = property.images || [];
    if (roomKey === "bedroom") {
      return imgs.filter((i) =>
        ["bedroom", "master_bedroom", "other_bedroom"].includes(i.roomTag)
      );
    }
    return imgs.filter((i) => i.roomTag === roomKey);
  };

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
    { label: "Category", value: property.category?.name || "To be Confirmed" },
    {
      label: "Purpose",
      value: isUnassigned
        ? "Pending Confirmation"
        : isRent
          ? "For Rent"
          : "For Sale",
    },
    {
      label: "Carpet Area",
      value:
        Number(property.carpetArea || 0) > 0
          ? formatArea(property.carpetArea, property.areaUnit)
          : "Details Coming Soon",
    },
    {
      label: "Built-Up Area",
      value:
        Number(property.builtUpArea || 0) > 0
          ? formatArea(property.builtUpArea, property.areaUnit)
          : "Details Coming Soon",
    },
    !isPlot && {
      label: "Bedrooms / BHK",
      value:
        property.bedrooms !== null && property.bedrooms !== undefined
          ? `${property.bedrooms} BHK`
          : "To be Confirmed",
    },
    !isPlot &&
      property.bathrooms !== null &&
      property.bathrooms !== undefined && {
        label: "Bathrooms",
        value: property.bathrooms,
      },
    !isPlot &&
      property.balconies !== null &&
      property.balconies !== undefined && {
        label: "Balconies",
        value: property.balconies,
      },
    !isPlot && {
      label: "Furnishing",
      value: property.isPreviewListing && !property.isDetailsComplete
        ? "To be Confirmed"
        : property.furnishingStatus?.replace(/_/g, " "),
    },
    property.propertyFacing && { label: "Facing", value: property.propertyFacing },
    property.parkingAvailability && {
      label: "Parking",
      value: property.parkingAvailability,
    },
    property.floorNumber !== null &&
      property.floorNumber !== undefined && {
        label: "Floor",
        value:
          property.totalFloors !== null && property.totalFloors !== undefined
            ? `${property.floorNumber} of ${property.totalFloors}`
            : `${property.floorNumber}`,
      },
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
        {property.isPreviewListing && (
          <div className="flex flex-wrap items-start gap-3 rounded-2xl border border-gold/50 bg-ivory p-4 text-xs text-charcoal">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-gold-dark" />
            <div className="space-y-0.5">
              <p className="font-semibold text-bronze">
                Preview Listing — Details Pending Confirmation
              </p>
              <p className="text-neutral-700">
                Pricing, exact location, area measurements, BHK configuration, and sale/rent classification are awaiting confirmation by Coxora Estates. You may enquire or schedule a site visit; online booking will open once details are verified.
              </p>
            </div>
          </div>
        )}

        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="rounded-full bg-charcoal px-3 py-1 text-xs font-semibold uppercase text-gold-light">
                {isUnassigned ? "Preview Listing" : isRent ? "For Rent" : "For Sale"}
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
              {hasLocation
                ? [property.locality, property.city, property.state]
                    .filter(Boolean)
                    .join(", ")
                : "Location to be Updated"}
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
          <div className="min-w-0 space-y-8 lg:col-span-8">
            <PropertyGallery images={property.images} title={property.title} />

            <div className="rounded-2xl border border-beige bg-white p-6">
              <h2 className="font-heading text-2xl font-semibold text-charcoal">
                Property Overview
              </h2>
              <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-neutral-700">
                {property.description || "Detailed property description coming soon."}
              </p>

              <div className="mt-6 grid gap-3 sm:grid-cols-2 md:grid-cols-3">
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

            {roomDetails.length > 0 && (
              <div className="rounded-2xl border border-beige bg-white p-6">
                <h2 className="font-heading text-2xl font-semibold text-charcoal">
                  Room-wise Details
                </h2>
                <p className="mt-1 text-xs text-neutral-500">
                  Explore individual spaces within this residence. Images marked as representative are illustrative until unit-specific photos are updated.
                </p>

                <div className="mt-5 grid gap-5 sm:grid-cols-2">
                  {roomDetails.map((room, idx) => {
                    const roomImgs = getRoomImages(room.key);
                    const primaryRoomImg = roomImgs[0];
                    return (
                      <div
                        key={room._id || `${room.key}-${idx}`}
                        className="overflow-hidden rounded-xl border border-beige/80 bg-ivory/50"
                      >
                        {primaryRoomImg && (
                          <div className="relative h-44 w-full bg-ivory">
                            <img
                              src={resolveMediaUrl(primaryRoomImg.url)}
                              alt={primaryRoomImg.label || room.title}
                              loading="lazy"
                              className="h-full w-full object-cover"
                            />
                            {(room.isRepresentative || primaryRoomImg.isRepresentative) && (
                              <span className="absolute left-2.5 top-2.5 rounded-md bg-white/95 px-2 py-0.5 text-[10px] font-semibold text-bronze shadow-sm">
                                Representative Image
                              </span>
                            )}
                            {roomImgs.length > 1 && (
                              <span className="absolute bottom-2.5 right-2.5 rounded bg-charcoal/80 px-2 py-0.5 text-[10px] text-ivory">
                                +{roomImgs.length - 1} view{roomImgs.length - 1 > 1 ? "s" : ""}
                              </span>
                            )}
                          </div>
                        )}
                        <div className="p-4">
                          <h3 className="font-heading text-lg font-semibold text-charcoal">
                            {room.title}
                          </h3>
                          <p className="mt-1.5 text-xs leading-relaxed text-neutral-700">
                            {room.description || "Details coming soon."}
                          </p>
                          {room.statusNote && (
                            <p className="mt-2 inline-block rounded bg-white px-2 py-0.5 text-[10px] font-medium text-bronze">
                              {room.statusNote}
                            </p>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {techSpecs.length > 0 && (
              <div className="rounded-2xl border border-beige bg-white p-6">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h2 className="font-heading text-2xl font-semibold text-charcoal">
                      Technical Specifications
                    </h2>
                    {property.specificationsSourceNote && (
                      <p className="mt-1 text-xs text-neutral-600">
                        {property.specificationsSourceNote}
                      </p>
                    )}
                  </div>
                  <span className="rounded-full border border-gold/50 bg-ivory px-3 py-1 text-[11px] font-semibold capitalize text-bronze">
                    {(property.specificationsStatus || "pending_confirmation").replace(/_/g, " ")}
                  </span>
                </div>

                <div className="mt-5 space-y-2.5">
                  {techSpecs.map((section, idx) => {
                    const secKey = section.key || section._id || idx;
                    const isOpen = Boolean(openSpecKeys[secKey]);
                    return (
                      <div
                        key={secKey}
                        className="overflow-hidden rounded-xl border border-beige/80 bg-ivory/40"
                      >
                        <button
                          type="button"
                          onClick={() => toggleSpec(secKey)}
                          className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left transition hover:bg-ivory"
                        >
                          <span className="font-heading text-base font-semibold text-charcoal">
                            {section.title}
                          </span>
                          {isOpen ? (
                            <ChevronUp className="h-4 w-4 shrink-0 text-bronze" />
                          ) : (
                            <ChevronDown className="h-4 w-4 shrink-0 text-bronze" />
                          )}
                        </button>
                        {isOpen && (
                          <div className="border-t border-beige/60 bg-white px-4 py-3">
                            <ul className="space-y-1.5 text-sm text-neutral-700">
                              {(section.items || []).map((item, i) => (
                                <li key={i} className="flex items-start gap-2">
                                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-gold-dark" />
                                  <span>{item}</span>
                                </li>
                              ))}
                            </ul>
                            {section.note && (
                              <p className="mt-2.5 rounded-lg bg-ivory px-3 py-1.5 text-xs text-bronze">
                                {section.note}
                              </p>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

                {extraSpecs.items?.length > 0 && (
                  <div className="mt-6 rounded-xl border border-gold/50 bg-ivory/70 p-5">
                    <div className="flex items-center gap-2">
                      <Layers className="h-4 w-4 text-gold-dark" />
                      <h3 className="font-heading text-lg font-semibold text-charcoal">
                        Extra Specifications (Optional / To Confirm)
                      </h3>
                    </div>
                    <ul className="mt-3 grid gap-2 text-sm text-neutral-700 sm:grid-cols-2">
                      {extraSpecs.items.map((item, i) => (
                        <li key={i} className="flex items-start gap-2">
                          <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-gold-dark" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                    {extraSpecs.note && (
                      <p className="mt-3 text-xs leading-relaxed text-bronze">
                        {extraSpecs.note}
                      </p>
                    )}
                  </div>
                )}
              </div>
            )}

            <PropertyAmenities amenities={property.amenities} />

            <div className="rounded-2xl border border-beige bg-white p-6">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-heading text-2xl font-semibold text-charcoal">
                  Floor Plan
                </h3>
                {property.floorPlan?.url && (
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setFloorPlanOpen(true)}
                  >
                    <Expand className="h-4 w-4" /> Fullscreen & Zoom
                  </Button>
                )}
              </div>

              {property.floorPlan?.url ? (
                <div>
                  <img
                    src={resolveMediaUrl(property.floorPlan.url)}
                    alt={property.floorPlan.caption || "Property floor plan"}
                    loading="lazy"
                    onClick={() => setFloorPlanOpen(true)}
                    className="max-h-96 w-full cursor-zoom-in rounded-xl border border-beige bg-ivory object-contain p-2"
                  />
                  {property.floorPlan.note && (
                    <p className="mt-2 text-xs text-neutral-600">
                      {property.floorPlan.note}
                    </p>
                  )}
                </div>
              ) : (
                <div className="rounded-xl border border-dashed border-beige bg-ivory/70 px-6 py-10 text-center">
                  <p className="font-heading text-base font-semibold text-charcoal">
                    Floor Plan Coming Soon
                  </p>
                  <p className="mt-1 text-xs text-neutral-600">
                    {property.floorPlan?.note ||
                      "Floor plan illustration has not been uploaded for this listing yet."}
                  </p>
                </div>
              )}
            </div>

            {hasLocation ? (
              <PropertyMap
                fullAddress={property.fullAddress}
                city={property.city}
                locality={property.locality}
                latitude={property.latitude}
                longitude={property.longitude}
              />
            ) : (
              <div className="rounded-2xl border border-beige bg-white p-6">
                <h3 className="font-heading text-xl font-semibold text-charcoal">
                  Location Details
                </h3>
                <p className="mt-2 text-sm text-neutral-600">
                  Location to be updated. Please contact Coxora Estates for exact site coordinates and directions.
                </p>
              </div>
            )}
          </div>

          <aside className="min-w-0 space-y-6 lg:col-span-4">
            <div className="sticky top-24 rounded-2xl border border-gold/50 bg-white p-6 shadow-luxury">
              <p className="text-xs font-semibold uppercase tracking-wider text-bronze">
                {isUnassigned
                  ? "Pricing Status"
                  : isRent
                    ? "Monthly Lease"
                    : "Offering Price"}
              </p>
              <div className="mt-1 flex items-baseline gap-2">
                <span className="font-heading text-3xl font-bold text-charcoal">
                  {priceLabel}
                </span>
                {isRent && Number(property.monthlyRent || 0) > 0 && (
                  <span className="text-xs text-neutral-500">/ month</span>
                )}
              </div>

              {isRent && Number(property.monthlyRent || 0) > 0 && (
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
                {isBookable ? (
                  <Button
                    onClick={handleBookClick}
                    className="w-full"
                    size="lg"
                  >
                    <Building2 className="h-4 w-4" /> Book Property
                  </Button>
                ) : (
                  <div className="rounded-xl border border-beige bg-ivory p-3 text-center text-xs font-semibold text-neutral-700">
                    {property.isPreviewListing || isUnassigned
                      ? "Booking opens once price & availability are confirmed"
                      : `Currently ${property.availabilityStatus?.replace(/_/g, " ")} — Bookings disabled`}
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
                  Send Enquiry
                </Button>

                <Link
                  to="/contact"
                  className="flex w-full items-center justify-center rounded-lg border border-beige bg-ivory px-4 py-2.5 text-sm font-semibold text-charcoal transition hover:border-gold"
                >
                  Contact Us
                </Link>

                {whatsappUrl && (
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#25D366] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#1EBE5D]"
                  >
                    <WhatsAppIcon className="h-4 w-4 text-white" /> WhatsApp About Property
                  </a>
                )}

                <a
                  href={telHref}
                  className="flex w-full items-center justify-center gap-2 rounded-lg border border-gold bg-ivory px-4 py-2.5 text-sm font-semibold text-charcoal transition hover:bg-gold/15"
                >
                  <Phone className="h-4 w-4 text-gold-dark" /> Call Us
                </a>

                <div className="flex justify-center pt-1">
                  <WhatsAppContactLink
                    property={property}
                    className="text-xs font-semibold text-charcoal hover:text-[#1EBE5D]"
                    iconClassName="h-4 w-4 text-[#25D366]"
                  />
                </div>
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
              Explore Other Properties
            </h2>
            <PropertyGrid
              properties={related}
              wishlistedIds={wishlistedIds}
            />
          </section>
        )}
      </div>

      {floorPlanOpen && property.floorPlan?.url && (
        <div
          ref={floorPlanModalRef}
          tabIndex={-1}
          role="dialog"
          aria-modal="true"
          aria-label="Floor plan viewer"
          data-modal-content="true"
          className="fixed inset-0 z-50 flex flex-col bg-black/92 p-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 text-white sm:gap-4">
            <span className="min-w-0 break-words font-heading text-base font-semibold sm:text-lg">
              {property.title} — Floor Plan
            </span>
            <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
              <button
                type="button"
                onClick={() => setFloorPlanZoom((z) => Math.max(0.5, +(z - 0.25).toFixed(2)))}
                className="rounded-lg bg-white/10 p-2 hover:bg-white/20"
                aria-label="Zoom out"
              >
                <ZoomOut className="h-4 w-4" />
              </button>
              <span className="w-12 text-center text-xs">{Math.round(floorPlanZoom * 100)}%</span>
              <button
                type="button"
                onClick={() => setFloorPlanZoom((z) => Math.min(3, +(z + 0.25).toFixed(2)))}
                className="rounded-lg bg-white/10 p-2 hover:bg-white/20"
                aria-label="Zoom in"
              >
                <ZoomIn className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setFloorPlanZoom(1)}
                className="rounded-lg bg-white/10 p-2 hover:bg-white/20"
                aria-label="Reset zoom"
              >
                <RotateCcw className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => {
                  setFloorPlanOpen(false);
                  setFloorPlanZoom(1);
                }}
                className="ml-2 rounded-lg bg-white/10 p-2 hover:bg-white/20"
                aria-label="Close floor plan"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
          </div>
          <div className="flex flex-1 items-center justify-center overflow-auto">
            <img
              src={resolveMediaUrl(property.floorPlan.url)}
              alt="Property floor plan zoomed"
              style={{ transform: `scale(${floorPlanZoom})`, transformOrigin: "center center" }}
              className="max-h-[82vh] max-w-[92vw] rounded-lg bg-white object-contain p-2 transition-transform duration-200"
            />
          </div>
        </div>
      )}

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
