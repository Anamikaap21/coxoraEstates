import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import toast from "react-hot-toast";
import StatusBadge from "../../../components/admin/StatusBadge";
import Button from "../../../components/common/Button";
import Input from "../../../components/common/Input";
import Loader from "../../../components/common/Loader";
import {
  convertSellRequest,
  getAdminSellRequestById,
  updateSellRequestStatus,
} from "../../../services/sellRequestService";
import { resolveMediaUrl } from "../../../utils/constants";
import { formatArea } from "../../../utils/formatArea";
import { formatCurrency } from "../../../utils/formatCurrency";

export default function SellRequestDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState("under_review");
  const [inspectionDate, setInspectionDate] = useState("");
  const [adminRemarks, setAdminRemarks] = useState("");
  const [saving, setSaving] = useState(false);
  const [converting, setConverting] = useState(false);

  const load = useCallback(() => {
    setLoading(true);
    getAdminSellRequestById(id)
      .then((res) => {
        setData(res);
        setStatus(res.sellRequest.status);
        setAdminRemarks(res.sellRequest.adminRemarks || "");
      })
      .catch((err) => toast.error(err.message))
      .finally(() => setLoading(false));
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  const handleUpdateStatus = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);
      await updateSellRequestStatus(id, {
        status,
        inspectionDate: inspectionDate || null,
        adminRemarks,
      });
      toast.success("Selling request updated");
      load();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleConvert = async () => {
    try {
      setConverting(true);
      const res = await convertSellRequest(id);
      toast.success(
        `Draft listing ${res.property.propertyCode} created! Review and publish when ready.`
      );
      navigate(`/admin/properties/${res.property._id}/edit`);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setConverting(false);
    }
  };

  if (loading) return <Loader label="Loading sell request..." />;
  if (!data?.sellRequest) return <p className="text-sm">Sell request not found.</p>;

  const { sellRequest, documents } = data;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4 rounded-2xl border border-beige bg-white p-6">
        <div>
          <div className="flex items-center gap-3">
            <span className="font-mono text-sm font-bold text-bronze">
              {sellRequest.sellRequestCode}
            </span>
            <StatusBadge status={sellRequest.status} />
          </div>
          <h1 className="mt-2 font-heading text-2xl font-bold text-charcoal">
            {sellRequest.propertyTitle}
          </h1>
          <p className="mt-1 text-sm text-neutral-600">
            Owner: <strong>{sellRequest.ownerName}</strong> &bull; {sellRequest.email} &bull;{" "}
            {sellRequest.mobile}
          </p>
        </div>

        {sellRequest.status === "approved" && !sellRequest.convertedProperty && (
          <Button onClick={handleConvert} loading={converting}>
            Convert to Draft Listing
          </Button>
        )}

        {sellRequest.convertedProperty && (
          <Link
            to={`/admin/properties/${sellRequest.convertedProperty._id}/edit`}
            className="rounded-lg bg-charcoal px-4 py-2 text-xs font-semibold text-gold-light"
          >
            Open Converted Listing ({sellRequest.convertedProperty.propertyCode})
          </Link>
        )}
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-7">
          <div className="rounded-2xl border border-beige bg-white p-6 space-y-3 text-sm">
            <h2 className="font-heading text-xl font-semibold text-charcoal">
              Submitted Property Information
            </h2>
            <p>
              <strong>Category:</strong> {sellRequest.category?.name}
            </p>
            <p>
              <strong>Location:</strong> {sellRequest.fullAddress}, {sellRequest.locality},{" "}
              {sellRequest.city}
            </p>
            <p>
              <strong>Area:</strong>{" "}
              {formatArea(sellRequest.propertyArea, sellRequest.areaUnit)}
            </p>
            <p>
              <strong>Expected Price:</strong>{" "}
              {formatCurrency(sellRequest.expectedPrice)}
            </p>
            <p>
              <strong>Ownership Details:</strong> {sellRequest.ownershipDetails}
            </p>
            <p className="rounded-xl bg-ivory p-3 text-neutral-700">
              {sellRequest.description}
            </p>
          </div>

          {sellRequest.images?.length > 0 && (
            <div className="rounded-2xl border border-beige bg-white p-6">
              <h2 className="mb-3 font-heading text-xl font-semibold text-charcoal">
                Submitted Photographs
              </h2>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {sellRequest.images.map((img, i) => (
                  <img
                    key={i}
                    src={resolveMediaUrl(img.url)}
                    alt="Owner property"
                    className="h-32 w-full rounded-xl object-cover"
                  />
                ))}
              </div>
            </div>
          )}

          <div className="rounded-2xl border border-beige bg-white p-6">
            <h2 className="mb-3 font-heading text-xl font-semibold text-charcoal">
              Ownership Documents ({documents?.length || 0})
            </h2>
            {documents?.length > 0 ? (
              <div className="space-y-2">
                {documents.map((d) => (
                  <div
                    key={d._id}
                    className="flex items-center justify-between rounded-xl border border-beige p-3 text-xs"
                  >
                    <span>
                      <strong>{d.title}</strong> ({d.documentType.replace(/_/g, " ")})
                    </span>
                    <div className="flex items-center gap-2">
                      <StatusBadge status={d.status} />
                      <Link
                        to={`/admin/documents/${d._id}`}
                        className="rounded bg-charcoal px-2.5 py-1 text-gold-light"
                      >
                        Review
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-neutral-500">No ownership documents attached yet.</p>
            )}
          </div>
        </div>

        <form
          onSubmit={handleUpdateStatus}
          className="space-y-4 rounded-2xl border border-beige bg-white p-6 lg:col-span-5"
        >
          <h2 className="font-heading text-xl font-semibold text-charcoal">
            Review & Decision
          </h2>
          <div>
            <label className="cx-label">Status</label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="cx-input"
            >
              <option value="new">New</option>
              <option value="under_review">Under Review</option>
              <option value="documents_pending">Documents Pending</option>
              <option value="inspection_scheduled">Inspection Scheduled</option>
              <option value="approved">Approved</option>
              <option value="rejected">Rejected</option>
              <option value="closed">Closed</option>
            </select>
          </div>
          <Input
            label="Inspection Date"
            type="date"
            value={inspectionDate}
            onChange={(e) => setInspectionDate(e.target.value)}
          />
          <div>
            <label className="cx-label">Admin Remarks</label>
            <textarea
              rows={3}
              value={adminRemarks}
              onChange={(e) => setAdminRemarks(e.target.value)}
              className="cx-input"
            />
          </div>
          <Button type="submit" loading={saving} className="w-full">
            Save Review Decision
          </Button>
        </form>
      </div>
    </div>
  );
}
