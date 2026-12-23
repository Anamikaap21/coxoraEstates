import { Eye, FileText, RefreshCw, AlertTriangle } from "lucide-react";
import StatusBadge from "../admin/StatusBadge";
import { formatDate } from "../../utils/formatDate";

export default function DocumentCard({
  doc,
  onPreview,
  onResubmit,
  resubmitting = false,
}) {
  const needsResubmit = ["rejected", "resubmission_required"].includes(
    doc.status
  );

  return (
    <div className="flex flex-col justify-between gap-4 rounded-2xl border border-beige bg-white p-5 shadow-sm transition hover:border-gold/40">
      <div className="space-y-2">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-ivory text-gold-dark">
              <FileText className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <p className="truncate font-semibold text-charcoal">
                {doc.title || doc.originalFilename || doc.originalName}
              </p>
              <p className="text-xs capitalize text-neutral-500">
                {(doc.documentType || doc.documentCategory || "").replace(/_/g, " ")}{" "}
                {doc.originalFilename ? `• ${doc.originalFilename} ` : ""}
                &bull; {formatDate(doc.createdAt)}
              </p>
            </div>
          </div>
          <StatusBadge status={doc.status} />
        </div>

        {(doc.rejectionReason || doc.adminRemarks) && (
          <div
            className={`mt-2 flex items-start gap-2 rounded-xl border p-3 text-xs ${
              needsResubmit
                ? "border-red-200 bg-red-50 text-red-700"
                : "border-beige bg-ivory text-neutral-700"
            }`}
          >
            {needsResubmit && (
              <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            )}
            <p>
              <strong>Remarks:</strong>{" "}
              {doc.rejectionReason || doc.adminRemarks}
            </p>
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2 border-t border-beige pt-3">
        <button
          type="button"
          onClick={() => onPreview(doc._id)}
          className="inline-flex items-center gap-1.5 rounded-lg border border-beige px-3 py-1.5 text-xs font-semibold text-charcoal transition hover:border-gold hover:bg-ivory"
        >
          <Eye className="h-3.5 w-3.5 text-bronze" /> Preview
        </button>

        {needsResubmit && onResubmit && (
          <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-gold px-3 py-1.5 text-xs font-semibold text-charcoal transition hover:bg-gold-dark hover:text-white">
            <RefreshCw
              className={`h-3.5 w-3.5 ${resubmitting ? "animate-spin" : ""}`}
            />
            {resubmitting ? "Uploading..." : "Replace & Resubmit"}
            <input
              type="file"
              accept=".pdf,.jpg,.jpeg,.png"
              className="hidden"
              disabled={resubmitting}
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) onResubmit(doc._id, file);
                e.target.value = "";
              }}
            />
          </label>
        )}
      </div>
    </div>
  );
}
