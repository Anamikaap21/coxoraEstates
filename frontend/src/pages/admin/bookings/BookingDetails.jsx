import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import toast from "react-hot-toast";
import StatusBadge from "../../../components/admin/StatusBadge";
import Button from "../../../components/common/Button";
import Input from "../../../components/common/Input";
import Loader from "../../../components/common/Loader";
import BookingTimeline from "../../../components/account/BookingTimeline";
import {
  getAdminBookingById,
  recordPayment,
  updateBookingStatus,
} from "../../../services/bookingService";
import { BOOKING_STATUS_FLOW } from "../../../utils/constants";
import { formatCurrency } from "../../../utils/formatCurrency";
import { formatDate } from "../../../utils/formatDate";
import { extractFieldErrors } from "../../../utils/validation";
import { offlinePaymentSchema } from "../../../validations/adminSchemas";

export default function AdminBookingDetails() {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [nextStatus, setNextStatus] = useState("");
  const [remarks, setRemarks] = useState("");
  const [updating, setUpdating] = useState(false);

  const [paymentForm, setPaymentForm] = useState({
    amount: "",
    paymentDate: new Date().toISOString().slice(0, 10),
    paymentMethod: "bank_transfer",
    paymentReference: "",
    paymentStatus: "verified",
    remarks: "",
  });
  const [paymentErrors, setPaymentErrors] = useState({});
  const [recordingPay, setRecordingPay] = useState(false);

  const load = useCallback(() => {
    setLoading(true);
    getAdminBookingById(id)
      .then((res) => {
        setData(res);
        setNextStatus(res.booking.status);
      })
      .catch((err) => toast.error(err.message))
      .finally(() => setLoading(false));
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  const handleStatusUpdate = async (e) => {
    e.preventDefault();
    try {
      setUpdating(true);
      await updateBookingStatus(id, { status: nextStatus, remarks });
      toast.success("Booking status updated");
      setRemarks("");
      load();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setUpdating(false);
    }
  };

  const handleRecordPayment = async (e) => {
    e.preventDefault();
    const parsed = offlinePaymentSchema.safeParse(paymentForm);
    if (!parsed.success) {
      const nextErrors = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0] || "amount";
        if (!nextErrors[key]) nextErrors[key] = issue.message;
      }
      setPaymentErrors(nextErrors);
      return;
    }

    try {
      setRecordingPay(true);
      setPaymentErrors({});
      await recordPayment(id, parsed.data);
      toast.success("Offline payment recorded");
      setPaymentForm({
        ...paymentForm,
        amount: "",
        paymentReference: "",
        remarks: "",
      });
      load();
    } catch (err) {
      setPaymentErrors(extractFieldErrors(err));
      toast.error(err.message);
    } finally {
      setRecordingPay(false);
    }
  };

  if (loading) return <Loader label="Loading booking workspace..." />;
  if (!data?.booking) return <p className="text-sm">Booking not found.</p>;

  const { booking, history, documents, payments } = data;
  const requiredTypes = Array.isArray(booking.requiredDocumentTypes)
    ? booking.requiredDocumentTypes
    : [];
  const verifiedDocTypes = new Set(
    (documents || [])
      .filter((d) => d.status === "verified")
      .map((d) => d.documentType)
  );
  const hasBlockingRejection = (documents || []).some((d) =>
    ["rejected", "resubmission_required"].includes(d.status)
  );
  const allMandatoryDocsVerified =
    requiredTypes.length > 0
      ? requiredTypes.every((t) => verifiedDocTypes.has(t)) && !hasBlockingRejection
      : (documents || []).length === 0 ||
        ((documents || []).every((d) => d.status === "verified") &&
          !hasBlockingRejection);

  const GATED_APPROVAL_STATUSES = [
    "documents_verified",
    "agreement_pending",
    "payment_pending",
    "confirmed",
    "completed",
  ];
  const isTargetBlockedByDocs =
    GATED_APPROVAL_STATUSES.includes(nextStatus) && !allMandatoryDocsVerified;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4 rounded-2xl border border-beige bg-white p-6">
        <div>
          <div className="flex items-center gap-3">
            <span className="font-mono text-sm font-bold text-bronze">
              {booking.bookingCode}
            </span>
            <StatusBadge status={booking.status} />
          </div>
          <h1 className="mt-2 font-heading text-2xl font-bold text-charcoal">
            {booking.property?.title} ({booking.property?.propertyCode})
          </h1>
          <p className="mt-1 text-sm text-neutral-600">
            Customer: <strong>{booking.customerInfo?.fullName}</strong> &bull;{" "}
            {booking.customerInfo?.email} &bull; {booking.customerInfo?.mobile}
          </p>
        </div>
        <Link
          to={`/admin/customers/${booking.customer?._id || booking.customer}`}
          className="rounded-lg border border-gold px-3 py-1.5 text-xs font-semibold text-bronze"
        >
          Customer Profile
        </Link>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-7">
          <form
            onSubmit={handleStatusUpdate}
            className="space-y-4 rounded-2xl border border-beige bg-white p-6"
          >
            <h2 className="font-heading text-xl font-semibold text-charcoal">
              Update Booking Workflow Status
            </h2>
            {!allMandatoryDocsVerified && (
              <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
                Mandatory verification gate: all required customer documents must be verified in Document Verification before this booking can be approved or confirmed.
              </div>
            )}
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="cx-label">Target Status</label>
                <select
                  value={nextStatus}
                  onChange={(e) => setNextStatus(e.target.value)}
                  className="cx-input"
                >
                  {BOOKING_STATUS_FLOW.map((s) => (
                    <option
                      key={s}
                      value={s}
                      disabled={
                        GATED_APPROVAL_STATUSES.includes(s) &&
                        !allMandatoryDocsVerified
                      }
                    >
                      {s.replace(/_/g, " ")}
                    </option>
                  ))}
                </select>
              </div>
              <Input
                label="Admin Remarks"
                value={remarks}
                onChange={(e) => setRemarks(e.target.value)}
                placeholder="Notes shared in timeline & email"
              />
            </div>
            <Button
              type="submit"
              loading={updating}
              disabled={isTargetBlockedByDocs}
            >
              Update Status
            </Button>
          </form>

          <div className="rounded-2xl border border-beige bg-white p-6">
            <h2 className="mb-4 font-heading text-xl font-semibold text-charcoal">
              Booking Documents ({documents?.length || 0})
            </h2>
            {documents?.length > 0 ? (
              <div className="space-y-2.5">
                {documents.map((doc) => (
                  <div
                    key={doc._id}
                    className="flex items-center justify-between rounded-xl border border-beige bg-ivory/70 p-3"
                  >
                    <div>
                      <p className="text-sm font-semibold text-charcoal">
                        {doc.title}
                      </p>
                      <p className="text-xs text-neutral-500">
                        {doc.documentType.replace(/_/g, " ")}
                        {doc.originalFilename ? ` • ${doc.originalFilename}` : ""}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <StatusBadge status={doc.status} />
                      <Link
                        to={`/admin/documents/${doc._id}`}
                        className="rounded-lg bg-charcoal px-3 py-1 text-xs font-semibold text-gold-light"
                      >
                        Review
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-neutral-500">No documents attached yet.</p>
            )}
          </div>

          <form
            onSubmit={handleRecordPayment}
            noValidate
            className="space-y-4 rounded-2xl border border-beige bg-white p-6"
          >
            <h2 className="font-heading text-xl font-semibold text-charcoal">
              Record Offline Payment
            </h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                label="Amount (₹)"
                type="number"
                min="1"
                step="any"
                required
                value={paymentForm.amount}
                error={paymentErrors.amount}
                onChange={(e) => {
                  setPaymentErrors((prev) => ({ ...prev, amount: "" }));
                  setPaymentForm({ ...paymentForm, amount: e.target.value });
                }}
              />
              <Input
                label="Payment Date"
                type="date"
                required
                value={paymentForm.paymentDate}
                error={paymentErrors.paymentDate}
                onChange={(e) => {
                  setPaymentErrors((prev) => ({ ...prev, paymentDate: "" }));
                  setPaymentForm({ ...paymentForm, paymentDate: e.target.value });
                }}
              />
              <div>
                <label className="cx-label">Payment Method</label>
                <select
                  value={paymentForm.paymentMethod}
                  onChange={(e) =>
                    setPaymentForm({
                      ...paymentForm,
                      paymentMethod: e.target.value,
                    })
                  }
                  className="cx-input"
                >
                  <option value="bank_transfer">Bank Transfer</option>
                  <option value="neft_rtgs">NEFT / RTGS</option>
                  <option value="cheque">Cheque</option>
                  <option value="demand_draft">Demand Draft</option>
                  <option value="upi">UPI</option>
                  <option value="cash">Cash</option>
                </select>
              </div>
              <Input
                label="Reference / UTR / Cheque No."
                required
                value={paymentForm.paymentReference}
                error={paymentErrors.paymentReference}
                onChange={(e) => {
                  setPaymentErrors((prev) => ({
                    ...prev,
                    paymentReference: "",
                  }));
                  setPaymentForm({
                    ...paymentForm,
                    paymentReference: e.target.value,
                  });
                }}
              />
              <div>
                <label className="cx-label">Payment Status</label>
                <select
                  value={paymentForm.paymentStatus}
                  onChange={(e) =>
                    setPaymentForm({
                      ...paymentForm,
                      paymentStatus: e.target.value,
                    })
                  }
                  className="cx-input"
                >
                  <option value="pending">Pending</option>
                  <option value="verified">Verified</option>
                  <option value="cleared">Cleared</option>
                </select>
              </div>
              <Input
                label="Remarks"
                value={paymentForm.remarks}
                onChange={(e) =>
                  setPaymentForm({ ...paymentForm, remarks: e.target.value })
                }
              />
            </div>
            <Button type="submit" variant="dark" loading={recordingPay}>
              Record Payment
            </Button>

            {payments?.length > 0 && (
              <div className="mt-4 space-y-2 border-t border-beige pt-4">
                {payments.map((p) => (
                  <div
                    key={p._id}
                    className="flex items-center justify-between text-xs"
                  >
                    <span>
                      <strong>{formatCurrency(p.amount)}</strong> via{" "}
                      {p.paymentMethod} ({p.paymentReference}) &bull;{" "}
                      {formatDate(p.paymentDate)}
                    </span>
                    <StatusBadge status={p.paymentStatus} />
                  </div>
                ))}
              </div>
            )}
          </form>
        </div>

        <div className="lg:col-span-5">
          <div className="rounded-2xl border border-beige bg-white p-6">
            <h2 className="mb-4 font-heading text-xl font-semibold text-charcoal">
              Status Audit History
            </h2>
            <BookingTimeline history={history} />
          </div>
        </div>
      </div>
    </div>
  );
}
