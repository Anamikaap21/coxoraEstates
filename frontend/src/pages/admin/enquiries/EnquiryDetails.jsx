import { useCallback, useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import toast from "react-hot-toast";
import StatusBadge from "../../../components/admin/StatusBadge";
import Button from "../../../components/common/Button";
import Input from "../../../components/common/Input";
import Loader from "../../../components/common/Loader";
import {
  addEnquiryFollowUp,
  getAdminEnquiryById,
} from "../../../services/enquiryService";
import { formatDate } from "../../../utils/formatDate";

export default function EnquiryDetails() {
  const { id } = useParams();
  const [enquiry, setEnquiry] = useState(null);
  const [loading, setLoading] = useState(true);
  const [note, setNote] = useState("");
  const [status, setStatus] = useState("contacted");
  const [nextFollowUpDate, setNextFollowUpDate] = useState("");
  const [saving, setSaving] = useState(false);

  const load = useCallback(() => {
    setLoading(true);
    getAdminEnquiryById(id)
      .then((res) => {
        setEnquiry(res);
        setStatus(res.status);
      })
      .catch((err) => toast.error(err.message))
      .finally(() => setLoading(false));
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  const handleAddFollowUp = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);
      const updated = await addEnquiryFollowUp(id, {
        note,
        status,
        nextFollowUpDate: nextFollowUpDate || null,
      });
      setEnquiry(updated);
      setNote("");
      toast.success("Follow-up logged");
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <Loader label="Loading enquiry dossier..." />;
  if (!enquiry) return <p className="text-sm">Enquiry not found.</p>;

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-beige bg-white p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-mono text-sm font-bold text-bronze">
            {enquiry.enquiryCode}
          </span>
          <StatusBadge status={enquiry.status} />
        </div>
        <h1 className="mt-2 font-heading text-2xl font-bold text-charcoal">
          {enquiry.fullName}
        </h1>
        <p className="mt-1 text-sm text-neutral-600">
          {enquiry.email} &bull; {enquiry.mobile} &bull;{" "}
          {enquiry.enquiryType.replace(/_/g, " ")}
        </p>
        {(enquiry.preferredLocation || enquiry.budgetRange) && (
          <p className="mt-1 text-xs text-neutral-500">
            Location: {enquiry.preferredLocation || "—"} &bull; Budget:{" "}
            {enquiry.budgetRange || "—"}
          </p>
        )}
        <p className="mt-4 rounded-xl bg-ivory p-4 text-sm text-charcoal">
          {enquiry.message}
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <form
          onSubmit={handleAddFollowUp}
          className="space-y-4 rounded-2xl border border-beige bg-white p-6 lg:col-span-6"
        >
          <h2 className="font-heading text-xl font-semibold text-charcoal">
            Add Follow-Up & Update Status
          </h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="cx-label">Status</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="cx-input"
              >
                <option value="new">New</option>
                <option value="contacted">Contacted</option>
                <option value="follow_up_required">Follow-up Required</option>
                <option value="interested">Interested</option>
                <option value="converted">Converted</option>
                <option value="closed">Closed</option>
              </select>
            </div>
            <Input
              label="Next Follow-Up Date"
              type="date"
              value={nextFollowUpDate}
              onChange={(e) => setNextFollowUpDate(e.target.value)}
            />
          </div>
          <div>
            <label className="cx-label">Follow-Up Notes *</label>
            <textarea
              rows={3}
              required
              value={note}
              onChange={(e) => setNote(e.target.value)}
              className="cx-input"
              placeholder="Summarize call outcome or next step"
            />
          </div>
          <Button type="submit" loading={saving}>
            Save Follow-Up
          </Button>
        </form>

        <div className="rounded-2xl border border-beige bg-white p-6 lg:col-span-6">
          <h2 className="mb-4 font-heading text-xl font-semibold text-charcoal">
            Follow-Up Log ({enquiry.followUps?.length || 0})
          </h2>
          <div className="space-y-3">
            {enquiry.followUps?.length > 0 ? (
              [...enquiry.followUps].reverse().map((f, idx) => (
                <div
                  key={f._id || idx}
                  className="rounded-xl border border-beige bg-ivory/70 p-3.5 text-xs"
                >
                  <div className="flex items-center justify-between">
                    <StatusBadge status={f.statusAtTime} />
                    <span className="text-neutral-500">
                      {formatDate(f.addedAt, true)}
                    </span>
                  </div>
                  <p className="mt-2 text-sm text-charcoal">{f.note}</p>
                  {f.nextFollowUpDate && (
                    <p className="mt-1 text-bronze">
                      Next follow-up: {formatDate(f.nextFollowUpDate)}
                    </p>
                  )}
                </div>
              ))
            ) : (
              <p className="text-sm text-neutral-500">No follow-ups recorded yet.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
