import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import toast from "react-hot-toast";
import StatusBadge from "../../../components/admin/StatusBadge";
import Button from "../../../components/common/Button";
import Loader from "../../../components/common/Loader";
import {
  fetchPrivateDocumentBlob,
  getAdminDocuments,
  verifyDocument,
} from "../../../services/documentService";
import { formatDate } from "../../../utils/formatDate";
import { extractFieldErrors } from "../../../utils/validation";
import { verifyDocumentDecisionSchema } from "../../../validations/adminSchemas";

export default function VerifyDocuments() {
  const { id } = useParams();
  const [doc, setDoc] = useState(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState("verified");
  const [rejectionReason, setRejectionReason] = useState("");
  const [adminRemarks, setAdminRemarks] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setLoading(true);
    getAdminDocuments({ limit: 100 })
      .then((res) => {
        const found = (res.items || []).find((d) => d._id === id);
        setDoc(found || null);
        if (found) {
          setStatus(found.status === "pending" ? "verified" : found.status);
          setRejectionReason(found.rejectionReason || "");
          setAdminRemarks(found.adminRemarks || "");
        }
      })
      .finally(() => setLoading(false));
  }, [id]);

  const loadPreview = async () => {
    try {
      const blob = await fetchPrivateDocumentBlob(id);
      const url = URL.createObjectURL(blob);
      setPreviewUrl(url);
    } catch (err) {
      toast.error(err.message);
    }
  };

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const parsed = verifyDocumentDecisionSchema.safeParse({
      status,
      rejectionReason,
      adminRemarks,
    });
    if (!parsed.success) {
      const nextErrors = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0] || "rejectionReason";
        if (!nextErrors[key]) nextErrors[key] = issue.message;
      }
      setFieldErrors(nextErrors);
      return;
    }

    try {
      setSaving(true);
      setFieldErrors({});
      const updated = await verifyDocument(id, parsed.data);
      setDoc((prev) => ({ ...prev, ...updated }));
      toast.success("Document verification updated");
    } catch (err) {
      setFieldErrors(extractFieldErrors(err));
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <Loader label="Loading document..." />;
  if (!doc) return <p className="text-sm">Document not found.</p>;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-beige bg-white p-6">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="font-heading text-2xl font-bold text-charcoal">
              {doc.title}
            </h1>
            <StatusBadge status={doc.status} />
          </div>
          <p className="mt-1 text-xs text-neutral-600">
            Owner: <strong>{doc.owner?.fullName}</strong> ({doc.owner?.email}) &bull;{" "}
            {doc.documentType.replace(/_/g, " ")}
            {doc.originalFilename ? ` • File: ${doc.originalFilename}` : ""} &bull; Uploaded{" "}
            {formatDate(doc.createdAt, true)}
          </p>
          {doc.booking && (
            <p className="mt-1 text-xs text-bronze">
              Booking: <strong className="font-mono">{doc.booking.bookingCode}</strong>
              {doc.booking.property?.title
                ? ` • Property: ${doc.booking.property.title}`
                : ""}
            </p>
          )}
        </div>

        <Button onClick={loadPreview} variant="dark">
          Decrypt & Preview File
        </Button>
      </div>

      {previewUrl && (
        <div className="rounded-2xl border border-gold/50 bg-white p-4">
          {doc.mimeType === "application/pdf" ? (
            <iframe
              src={previewUrl}
              title="Document preview"
              className="h-[340px] w-full rounded-xl border border-beige sm:h-[520px]"
            />
          ) : (
            <img
              src={previewUrl}
              alt={doc.title}
              className="mx-auto max-h-[340px] w-full rounded-xl object-contain sm:max-h-[520px]"
            />
          )}
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        noValidate
        className="space-y-4 rounded-2xl border border-beige bg-white p-6"
      >
        <h2 className="font-heading text-xl font-semibold text-charcoal">
          Manual Admin Verification Decision
        </h2>
        <p className="text-xs text-neutral-500">
          Note: This records a manual internal verification review by Coxora Estates staff (not an automated government API check).
        </p>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="cx-label">Decision Status</label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="cx-input"
            >
              <option value="under_review">Under Review</option>
              <option value="verified">Approve (Verified)</option>
              <option value="resubmission_required">Request Resubmission</option>
              <option value="rejected">Reject</option>
            </select>
          </div>

          <div>
            <label htmlFor="verify-rejection" className="cx-label">
              Rejection / Resubmission Reason{" "}
              {["rejected", "resubmission_required"].includes(status) && (
                <span className="text-red-600">*</span>
              )}
            </label>
            <input
              id="verify-rejection"
              type="text"
              aria-invalid={fieldErrors.rejectionReason ? "true" : "false"}
              value={rejectionReason}
              onChange={(e) => {
                setFieldErrors((prev) => ({ ...prev, rejectionReason: "" }));
                setRejectionReason(e.target.value);
              }}
              placeholder="e.g. Document image blurry or cropped"
              className={`cx-input ${
                fieldErrors.rejectionReason ? "border-red-500" : ""
              }`}
            />
            {fieldErrors.rejectionReason && (
              <p role="alert" className="mt-1 text-xs text-red-600">
                {fieldErrors.rejectionReason}
              </p>
            )}
          </div>
        </div>

        <div>
          <label className="cx-label">Internal / Customer Remarks</label>
          <textarea
            rows={2}
            value={adminRemarks}
            onChange={(e) => setAdminRemarks(e.target.value)}
            className="cx-input"
          />
        </div>

        <Button type="submit" loading={saving}>
          Save Verification Decision
        </Button>
      </form>
    </div>
  );
}
