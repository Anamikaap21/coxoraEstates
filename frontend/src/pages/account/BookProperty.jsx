import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import toast from "react-hot-toast";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import AccountPageHeader from "../../components/account/AccountPageHeader";
import { DirectContactStrip } from "../../components/common/ContactLinks";
import Loader from "../../components/common/Loader";
import BookingForm from "../../components/forms/BookingForm";
import { createBooking } from "../../services/bookingService";
import { getPublicProperties } from "../../services/propertyService";
import {
  formatPropertyLocation,
  formatPropertyPrice,
  isPropertyBookable,
} from "../../utils/formatCurrency";

export default function BookProperty() {
  const { propertyId } = useParams();
  const [property, setProperty] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [serverDocErrors, setServerDocErrors] = useState({});
  const [submittedBooking, setSubmittedBooking] = useState(null);

  useEffect(() => {
    document.title = "Book Property | Coxora Estates";
    getPublicProperties({ limit: 100 })
      .then((data) => {
        const found = (data.items || []).find((p) => p._id === propertyId);
        setProperty(found || null);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [propertyId]);

  const handleSubmitBooking = async (formData) => {
    try {
      setSubmitting(true);
      setUploadProgress(0);
      setServerDocErrors({});
      const booking = await createBooking(formData, (evt) => {
        if (evt.total) {
          setUploadProgress(Math.round((evt.loaded * 100) / evt.total));
        }
      });

      setSubmittedBooking(booking);
      toast.success(`Booking request ${booking.bookingCode} submitted!`);
    } catch (err) {
      if (err?.errors && typeof err.errors === "object" && !Array.isArray(err.errors)) {
        const mapped = {};
        Object.entries(err.errors).forEach(([k, v]) => {
          if (k.startsWith("docs.")) {
            mapped[k.slice(5)] = v;
          }
        });
        if (Object.keys(mapped).length > 0) setServerDocErrors(mapped);
      }
      toast.error(err.message);
    } finally {
      setSubmitting(false);
      setUploadProgress(0);
    }
  };

  if (loading) return <Loader label="Loading property details..." />;

  if (!property) {
    return (
      <div>
        <AccountPageHeader
          title="Property Booking"
          breadcrumbLabel="Book Property"
          showTabs={false}
        />
        <div className="cx-container py-12">
          <div className="mx-auto max-w-2xl rounded-2xl border border-beige bg-white p-8 text-center shadow-sm">
            <h2 className="font-heading text-2xl font-bold text-charcoal">
              Property Not Available
            </h2>
            <p className="mt-2 text-sm text-neutral-600">
              This property may no longer be published or available for booking.
            </p>
            <Link
              to="/properties"
              className="mt-5 inline-block rounded-lg bg-gold px-5 py-2.5 text-sm font-semibold text-charcoal"
            >
              Browse Properties
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div>
      <AccountPageHeader
        title={`Book: ${property.title}`}
        subtitle={`${formatPropertyLocation(property)} • ${formatPropertyPrice(property)}${
          property.listingPurpose === "rent" && Number(property.monthlyRent || 0) > 0
            ? " / month"
            : ""
        }`}
        breadcrumbLabel="Book Property"
        showTabs={false}
      />

      <div className="cx-container py-10">
        <div className="mx-auto max-w-4xl space-y-6">
          {submittedBooking ? (
            <div className="rounded-2xl border border-gold/40 bg-white p-8 text-center shadow-luxury">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
                <CheckCircle2 className="h-8 w-8" />
              </div>
              <p className="mt-4 font-mono text-xs font-semibold uppercase tracking-widest text-bronze">
                Reference ID: {submittedBooking.bookingCode}
              </p>
              <h2 className="mt-2 font-heading text-2xl font-bold text-charcoal">
                Booking Request Submitted
              </h2>
              <p className="mx-auto mt-2 max-w-xl text-sm text-neutral-600">
                Your request and required verification documents for{" "}
                <strong>{property.title}</strong> have been received. Current
                status:{" "}
                <strong className="capitalize text-charcoal">
                  {submittedBooking.status?.replace(/_/g, " ") ||
                    "document verification pending"}
                </strong>
                . Our team will review your documents before confirming your
                booking.
              </p>

              <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                <Link
                  to={`/account/bookings/${submittedBooking._id}`}
                  className="inline-flex items-center gap-2 rounded-lg bg-gold px-5 py-2.5 text-sm font-semibold text-charcoal transition hover:bg-gold-dark hover:text-white"
                >
                  View Booking &amp; Documents{" "}
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  to="/account/bookings"
                  className="inline-flex items-center gap-2 rounded-lg border border-beige bg-white px-5 py-2.5 text-sm font-semibold text-charcoal transition hover:border-gold"
                >
                  View My Bookings
                </Link>
                <Link
                  to="/properties"
                  className="inline-flex items-center gap-2 rounded-lg border border-beige bg-ivory px-5 py-2.5 text-sm font-semibold text-charcoal transition hover:border-gold"
                >
                  Continue Exploring Properties
                </Link>
              </div>
            </div>
          ) : !isPropertyBookable(property) ? (
            <div className="rounded-2xl border border-amber-200 bg-amber-50 p-6 text-sm text-amber-900">
              {property.isPreviewListing || property.listingPurpose === "unassigned"
                ? "This listing is currently a preview awaiting confirmed pricing, location, and availability details. Online booking is disabled until Coxora Estates confirms the listing."
                : `This property is currently marked as ${property.availabilityStatus.replace(/_/g, " ")} and is not accepting new booking requests.`}
              <div className="mt-4">
                <Link
                  to={`/properties/${property.slug}`}
                  className="inline-block rounded-lg bg-charcoal px-4 py-2 text-xs font-semibold text-gold-light"
                >
                  Return to Property &amp; Enquire
                </Link>
              </div>
            </div>
          ) : (
            <BookingForm
              property={property}
              onSubmitBooking={handleSubmitBooking}
              submitting={submitting}
              uploadProgress={uploadProgress}
              serverDocErrors={serverDocErrors}
            />
          )}

          <DirectContactStrip
            property={property}
            heading="Need assistance with your booking?"
          />
        </div>
      </div>
    </div>
  );
}
