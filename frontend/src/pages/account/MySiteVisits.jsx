import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import { Calendar, Clock, MapPin } from "lucide-react";
import AccountPageHeader from "../../components/account/AccountPageHeader";
import StatusBadge from "../../components/admin/StatusBadge";
import Button from "../../components/common/Button";
import ConfirmDialog from "../../components/common/ConfirmDialog";
import EmptyState from "../../components/common/EmptyState";
import Input from "../../components/common/Input";
import Loader from "../../components/common/Loader";
import Modal from "../../components/common/Modal";
import {
  cancelMySiteVisit,
  getMySiteVisits,
  rescheduleMySiteVisit,
} from "../../services/siteVisitService";
import { formatDate } from "../../utils/formatDate";
import {
  extractFieldErrors,
  getTodayIndiaISO,
  isTodayOrFutureIndiaDate,
} from "../../utils/validation";

const UPCOMING_STATUSES = ["requested", "confirmed", "rescheduled"];

export default function MySiteVisits() {
  const [visits, setVisits] = useState([]);
  const [loading, setLoading] = useState(true);
  const [cancelTarget, setCancelTarget] = useState(null);
  const [cancelling, setCancelling] = useState(false);
  const [rescheduleTarget, setRescheduleTarget] = useState(null);
  const [rescheduleForm, setRescheduleForm] = useState({
    preferredDate: "",
    preferredTime: "11:00 AM",
  });
  const [rescheduleErrors, setRescheduleErrors] = useState({});
  const [rescheduling, setRescheduling] = useState(false);

  const loadVisits = useCallback(() => {
    setLoading(true);
    getMySiteVisits()
      .then(setVisits)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    document.title = "My Site Visits | Coxora Estates";
    loadVisits();
  }, [loadVisits]);

  const upcomingVisits = visits.filter((v) =>
    UPCOMING_STATUSES.includes(v.status)
  );
  const pastVisits = visits.filter(
    (v) => !UPCOMING_STATUSES.includes(v.status)
  );

  const handleConfirmCancel = async () => {
    if (!cancelTarget) return;
    try {
      setCancelling(true);
      await cancelMySiteVisit(cancelTarget._id);
      toast.success("Site visit cancelled");
      setCancelTarget(null);
      loadVisits();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setCancelling(false);
    }
  };

  const openReschedule = (visit) => {
    setRescheduleTarget(visit);
    setRescheduleErrors({});
    const isoDate = visit.preferredDate
      ? new Date(visit.preferredDate).toISOString().split("T")[0]
      : "";
    setRescheduleForm({
      preferredDate: isoDate,
      preferredTime: visit.preferredTime || "11:00 AM",
    });
  };

  const handleRescheduleSubmit = async (e) => {
    e.preventDefault();
    if (!rescheduleTarget) return;

    const nextErrors = {};
    if (!rescheduleForm.preferredDate) {
      nextErrors.preferredDate = "Please select a preferred visit date.";
    } else if (!isTodayOrFutureIndiaDate(rescheduleForm.preferredDate)) {
      nextErrors.preferredDate = "Rescheduled visit date cannot be in the past.";
    }
    if (!rescheduleForm.preferredTime) {
      nextErrors.preferredTime = "Please select a time slot.";
    }

    if (Object.keys(nextErrors).length > 0) {
      setRescheduleErrors(nextErrors);
      return;
    }

    try {
      setRescheduling(true);
      setRescheduleErrors({});
      await rescheduleMySiteVisit(rescheduleTarget._id, rescheduleForm);
      toast.success("Site visit reschedule request submitted");
      setRescheduleTarget(null);
      loadVisits();
    } catch (err) {
      setRescheduleErrors(extractFieldErrors(err));
      toast.error(err.message);
    } finally {
      setRescheduling(false);
    }
  };

  const renderVisitCard = (v, allowActions) => {
    const coverImage =
      v.property?.coverImage?.url ||
      v.property?.images?.[0]?.url ||
      "/images/placeholders/property-placeholder.webp";

    return (
      <article
        key={v._id}
        className="flex flex-col overflow-hidden rounded-2xl border border-beige bg-white shadow-sm"
      >
        <div className="relative h-40 w-full overflow-hidden bg-ivory">
          <img
            src={coverImage}
            alt={v.property?.title || "Property"}
            className="h-full w-full object-cover"
          />
          <div className="absolute right-3 top-3">
            <StatusBadge status={v.status} />
          </div>
        </div>

        <div className="flex flex-1 flex-col justify-between p-5">
          <div className="space-y-2">
            <span className="font-mono text-xs font-semibold text-bronze">
              {v.visitCode}
            </span>
            <Link
              to={`/properties/${v.property?.slug}`}
              className="block font-heading text-lg font-bold text-charcoal hover:text-bronze"
            >
              {v.property?.title || "Selected Property"}
            </Link>
            {v.property && (
              <p className="flex items-center gap-1 text-xs text-neutral-600">
                <MapPin className="h-3.5 w-3.5 text-gold-dark" />
                {v.property.locality}, {v.property.city}
              </p>
            )}
            <div className="flex flex-wrap gap-3 pt-1 text-xs text-neutral-700">
              <span className="flex items-center gap-1">
                <Calendar className="h-3.5 w-3.5 text-gold-dark" />
                {formatDate(v.preferredDate)}
              </span>
              <span className="flex items-center gap-1">
                <Clock className="h-3.5 w-3.5 text-gold-dark" />
                {v.preferredTime}
              </span>
            </div>
            {v.adminRemarks && (
              <p className="rounded-lg bg-ivory p-2.5 text-xs text-neutral-700">
                <strong>Advisory Note:</strong> {v.adminRemarks}
              </p>
            )}
          </div>

          {allowActions && (
            <div className="mt-4 flex flex-wrap gap-2 border-t border-beige pt-3">
              <Button
                size="sm"
                variant="outline"
                onClick={() => openReschedule(v)}
              >
                Reschedule
              </Button>
              <Button
                size="sm"
                variant="danger"
                onClick={() => setCancelTarget(v)}
              >
                Cancel Visit
              </Button>
            </div>
          )}
        </div>
      </article>
    );
  };

  return (
    <div>
      <AccountPageHeader
        title="My Site Visits"
        subtitle="Coordinate upcoming guided tours and review past walkthroughs."
        breadcrumbLabel="Site Visits"
        action={
          <Link
            to="/properties"
            className="inline-block rounded-lg bg-gold px-4 py-2 text-xs font-semibold text-charcoal transition hover:bg-gold-dark hover:text-white"
          >
            Browse Properties
          </Link>
        }
      />

      <div className="cx-container space-y-10 py-10">
        {loading ? (
          <Loader label="Loading your site visits..." />
        ) : visits.length === 0 ? (
          <EmptyState
            title="No site visits scheduled"
            description="Open any property page and click Schedule Site Visit to request a guided tour."
            action={
              <Link
                to="/properties"
                className="rounded-lg bg-gold px-5 py-2.5 text-sm font-semibold text-charcoal"
              >
                Explore Properties
              </Link>
            }
          />
        ) : (
          <>
            <section className="space-y-4">
              <h2 className="font-heading text-xl font-bold text-charcoal">
                Upcoming Site Visits ({upcomingVisits.length})
              </h2>
              {upcomingVisits.length === 0 ? (
                <p className="rounded-2xl border border-beige bg-white p-6 text-sm text-neutral-500">
                  No upcoming scheduled visits.
                </p>
              ) : (
                <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                  {upcomingVisits.map((v) => renderVisitCard(v, true))}
                </div>
              )}
            </section>

            {pastVisits.length > 0 && (
              <section className="space-y-4">
                <h2 className="font-heading text-xl font-bold text-charcoal">
                  Completed & Cancelled Visits ({pastVisits.length})
                </h2>
                <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                  {pastVisits.map((v) => renderVisitCard(v, false))}
                </div>
              </section>
            )}
          </>
        )}
      </div>

      {/* Cancel Confirm */}
      <ConfirmDialog
        isOpen={Boolean(cancelTarget)}
        onClose={() => setCancelTarget(null)}
        onConfirm={handleConfirmCancel}
        loading={cancelling}
        title="Cancel Site Visit"
        message={`Are you sure you want to cancel your site visit (${cancelTarget?.visitCode})?`}
        confirmLabel="Cancel Visit"
      />

      {/* Reschedule Modal */}
      <Modal
        isOpen={Boolean(rescheduleTarget)}
        onClose={() => setRescheduleTarget(null)}
        title="Reschedule Site Visit"
      >
        <form onSubmit={handleRescheduleSubmit} noValidate className="space-y-4">
          <Input
            label="Preferred Date"
            type="date"
            required
            min={getTodayIndiaISO()}
            value={rescheduleForm.preferredDate}
            error={rescheduleErrors.preferredDate}
            onChange={(e) => {
              setRescheduleErrors((prev) => ({ ...prev, preferredDate: "" }));
              setRescheduleForm({
                ...rescheduleForm,
                preferredDate: e.target.value,
              });
            }}
          />
          <div>
            <label className="cx-label">Preferred Time Slot</label>
            <select
              value={rescheduleForm.preferredTime}
              onChange={(e) =>
                setRescheduleForm({
                  ...rescheduleForm,
                  preferredTime: e.target.value,
                })
              }
              className="cx-input"
            >
              <option value="10:00 AM">10:00 AM</option>
              <option value="11:00 AM">11:00 AM</option>
              <option value="12:30 PM">12:30 PM</option>
              <option value="03:00 PM">03:00 PM</option>
              <option value="04:30 PM">04:30 PM</option>
              <option value="06:00 PM">06:00 PM</option>
            </select>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setRescheduleTarget(null)}
            >
              Close
            </Button>
            <Button type="submit" loading={rescheduling}>
              Confirm Reschedule
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
