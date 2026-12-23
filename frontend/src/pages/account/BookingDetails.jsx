import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import toast from "react-hot-toast";
import { AlertTriangle, ArrowLeft, MapPin } from "lucide-react";
import AccountPageHeader from "../../components/account/AccountPageHeader";
import BookingTimeline from "../../components/account/BookingTimeline";
import DocumentCard from "../../components/account/DocumentCard";
import StatusBadge from "../../components/admin/StatusBadge";
import Button from "../../components/common/Button";
import ConfirmDialog from "../../components/common/ConfirmDialog";
import Loader from "../../components/common/Loader";
import DocumentUploader from "../../components/forms/DocumentUploader";
import { cancelBooking, getMyBookingById } from "../../services/bookingService";
import {
  fetchPrivateDocumentBlob,
  resubmitDocument,
} from "../../services/documentService";
import { formatCurrency } from "../../utils/formatCurrency";
import { formatDate } from "../../utils/formatDate";

export default function BookingDetails() {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [cancelOpen, setCancelOpen] = useState(false);
  const [cancelReason, setCancelReason] = useState("Plans changed");
  const [cancelling, setCancelling] = useState(false);
  const [resubmittingId, setResubmittingId] = useState(null);

  const loadBooking = useCallback(() => {
    setLoading(true);
    getMyBookingById(id)
      .then(setData)
      .catch((err) => toast.error(err.message))
      .finally(() => setLoading(false));
  }, [id]);

  useEffect(() => {
    document.title = "Booking Details | Coxora Estates";
    loadBooking();
  }, [loadBooking]);

  const handleCancel = async () => {
    try {
      setCancelling(true);
      await cancelBooking(id, cancelReason);
      toast.success("Booking cancelled");
      setCancelOpen(false);
      loadBooking();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setCancelling(false);
    }
  };

  const handlePreviewDoc = async (docId) => {
    try {
      const blob = await fetchPrivateDocumentBlob(docId);
      const url = URL.createObjectURL(blob);
      window.open(url, "_blank", "noopener,noreferrer");
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleResubmitDoc = async (docId, file) => {
    const formData = new FormData();
    formData.append("document", file);
    try {
      setResubmittingId(docId);
      await resubmitDocument(docId, formData);
      toast.success("Document resubmitted successfully");
      loadBooking();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setResubmittingId(null);
    }
  };

  if (loading) return <Loader label="Loading booking details..." />;
  if (!data?.booking) {
    return (
      <div className="cx-container py-16 text-center">
        <p className="text-sm text-neutral-600">Booking record not found.</p>
        <Link
          to="/account/bookings"
          className="mt-4 inline-block text-sm font-semibold text-bronze underline"
        >
          Back to My Bookings
        </Link>
      </div>
    );
  }

  const { booking, history, documents, payments } = data;
  const isTerminal = ["completed", "rejected", "cancelled"].includes(
    booking.status
  );

  return (
    <div>
      <AccountPageHeader
        title={booking.property?.title || "Booking Details"}
        subtitle={`Reference: ${booking.bookingCode} • Transaction Type: ${booking.transactionType?.toUpperCase()}`}
        breadcrumbLabel={booking.bookingCode}
        action={
          <Link
            to="/account/bookings"
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/25 bg-white/10 px-4 py-2 text-xs font-semibold text-white hover:bg-white/20"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to My Bookings
          </Link>
        }
      />

      <div className="cx-container space-y-8 py-10">
        {/* Summary Card */}
        <div className="flex flex-wrap items-start justify-between gap-4 rounded-2xl border border-beige bg-white p-6 shadow-sm">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-3">
              <span className="font-mono text-sm font-bold text-bronze">
                {booking.bookingCode}
              </span>
              <StatusBadge status={booking.status} />
              {booking.documentVerificationStatus && (
                <span className="inline-flex items-center gap-1.5 text-xs text-neutral-600">
                  Docs: <StatusBadge status={booking.documentVerificationStatus} />
                </span>
              )}
            </div>
            <h2 className="font-heading text-2xl font-bold text-charcoal">
              {booking.property?.title}
            </h2>
            <p className="flex items-center gap-1.5 text-sm text-neutral-600">
              <MapPin className="h-4 w-4 text-gold-dark" />
              {booking.property?.fullAddress}, {booking.property?.city} &bull;{" "}
              <strong className="text-charcoal">
                {formatCurrency(booking.quotedAmount)}
              </strong>
            </p>
            {booking.preferredVisitDate && (
              <p className="text-xs text-neutral-500">
                Preferred visit date: {formatDate(booking.preferredVisitDate)}
              </p>
            )}
            {booking.adminRemarks && (
              <div className="mt-2 rounded-xl border border-gold/30 bg-ivory p-3 text-xs text-charcoal">
                <strong>Coxora Advisory Note:</strong> {booking.adminRemarks}
              </div>
            )}
          </div>

          <div className="flex flex-wrap gap-2">
            {booking.property?.slug && (
              <Link
                to={`/properties/${booking.property.slug}`}
                className="rounded-lg border border-beige px-3.5 py-2 text-xs font-semibold text-charcoal hover:border-gold hover:bg-ivory"
              >
                View Property
              </Link>
            )}
            {!isTerminal && (
              <Button
                variant="danger"
                size="sm"
                onClick={() => setCancelOpen(true)}
              >
                Cancel Request
              </Button>
            )}
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-7">
            {documents?.some((d) =>
              ["rejected", "resubmission_required"].includes(d.status)
            ) && (
              <div
                role="alert"
                className="flex items-start gap-2.5 rounded-2xl border border-orange-200 bg-orange-50 p-4 text-xs text-orange-900"
              >
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-orange-600" />
                <div>
                  <p className="font-semibold">
                    Document Resubmission Required
                  </p>
                  <p className="mt-0.5">
                    One or more documents were flagged during verification. Please review the remarks below and use &ldquo;Replace &amp; Resubmit&rdquo; to update the document without creating a duplicate booking.
                  </p>
                </div>
              </div>
            )}

            <div className="rounded-2xl border border-beige bg-white p-6 shadow-sm">
              <h3 className="mb-4 font-heading text-xl font-semibold text-charcoal">
                Upload Additional Documents
              </h3>
              <DocumentUploader
                bookingId={booking._id}
                onUploaded={loadBooking}
              />
            </div>

            <div className="rounded-2xl border border-beige bg-white p-6 shadow-sm">
              <h3 className="mb-4 font-heading text-xl font-semibold text-charcoal">
                Submitted Documents ({documents?.length || 0})
              </h3>
              {documents?.length > 0 ? (
                <div className="space-y-3">
                  {documents.map((doc) => (
                    <DocumentCard
                      key={doc._id}
                      doc={doc}
                      onPreview={handlePreviewDoc}
                      onResubmit={handleResubmitDoc}
                      resubmitting={resubmittingId === doc._id}
                    />
                  ))}
                </div>
              ) : (
                <p className="text-sm text-neutral-500">
                  No documents uploaded for this booking yet.
                </p>
              )}
            </div>

            {payments?.length > 0 && (
              <div className="rounded-2xl border border-beige bg-white p-6 shadow-sm">
                <h3 className="mb-4 font-heading text-xl font-semibold text-charcoal">
                  Offline Payment Records
                </h3>
                <div className="space-y-2.5">
                  {payments.map((p) => (
                    <div
                      key={p._id}
                      className="flex items-center justify-between rounded-xl border border-beige p-3 text-sm"
                    >
                      <div>
                        <p className="font-semibold text-charcoal">
                          {formatCurrency(p.amount)} (
                          {p.paymentMethod.replace(/_/g, " ")})
                        </p>
                        <p className="text-xs text-neutral-500">
                          Ref: {p.paymentReference} &bull;{" "}
                          {formatDate(p.paymentDate)}
                        </p>
                      </div>
                      <StatusBadge status={p.paymentStatus} />
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="lg:col-span-5">
            <div className="rounded-2xl border border-beige bg-white p-6 shadow-sm">
              <h3 className="mb-4 font-heading text-xl font-semibold text-charcoal">
                Booking Progress Timeline
              </h3>
              <BookingTimeline history={history} />
            </div>
          </div>
        </div>
      </div>

      <ConfirmDialog
        isOpen={cancelOpen}
        onClose={() => setCancelOpen(false)}
        onConfirm={handleCancel}
        loading={cancelling}
        title="Cancel Booking Request"
        message={
          <div>
            <p className="mb-3">
              Please provide a brief reason for cancelling this request:
            </p>
            <input
              type="text"
              value={cancelReason}
              onChange={(e) => setCancelReason(e.target.value)}
              className="cx-input"
            />
          </div>
        }
        confirmLabel="Confirm Cancellation"
      />
    </div>
  );
}
