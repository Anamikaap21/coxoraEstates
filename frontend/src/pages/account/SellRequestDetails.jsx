import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import toast from "react-hot-toast";
import { ArrowLeft, MapPin } from "lucide-react";
import AccountPageHeader from "../../components/account/AccountPageHeader";
import DocumentCard from "../../components/account/DocumentCard";
import StatusBadge from "../../components/admin/StatusBadge";
import Loader from "../../components/common/Loader";
import DocumentUploader from "../../components/forms/DocumentUploader";
import {
  fetchPrivateDocumentBlob,
  resubmitDocument,
} from "../../services/documentService";
import { getMySellRequestById } from "../../services/sellRequestService";
import { formatCurrency } from "../../utils/formatCurrency";
import { formatDate } from "../../utils/formatDate";

export default function SellRequestDetails() {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [resubmittingId, setResubmittingId] = useState(null);

  const loadSellRequest = useCallback(() => {
    setLoading(true);
    getMySellRequestById(id)
      .then(setData)
      .catch((err) => toast.error(err.message))
      .finally(() => setLoading(false));
  }, [id]);

  useEffect(() => {
    document.title = "Sell Request Details | Coxora Estates";
    loadSellRequest();
  }, [loadSellRequest]);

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
      loadSellRequest();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setResubmittingId(null);
    }
  };

  if (loading) return <Loader label="Loading sell request details..." />;
  if (!data?.sellRequest) {
    return (
      <div className="cx-container py-16 text-center">
        <p className="text-sm text-neutral-600">Selling request not found.</p>
        <Link
          to="/account/sell-requests"
          className="mt-4 inline-block text-sm font-semibold text-bronze underline"
        >
          Back to My Sell Requests
        </Link>
      </div>
    );
  }

  const { sellRequest, documents } = data;

  return (
    <div>
      <AccountPageHeader
        title={sellRequest.propertyTitle}
        subtitle={`Reference: ${sellRequest.sellRequestCode} • Submitted ${formatDate(
          sellRequest.createdAt
        )}`}
        breadcrumbLabel={sellRequest.sellRequestCode}
        action={
          <Link
            to="/account/sell-requests"
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/25 bg-white/10 px-4 py-2 text-xs font-semibold text-white hover:bg-white/20"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to Sell Requests
          </Link>
        }
      />

      <div className="cx-container space-y-8 py-10">
        {/* Property Overview */}
        <div className="rounded-2xl border border-beige bg-white p-6 shadow-sm">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-beige pb-4">
            <div>
              <div className="flex items-center gap-3">
                <span className="font-mono text-xs font-bold text-bronze">
                  {sellRequest.sellRequestCode}
                </span>
                <StatusBadge status={sellRequest.status} />
              </div>
              <h2 className="mt-2 font-heading text-2xl font-bold text-charcoal">
                {sellRequest.propertyTitle}
              </h2>
              <p className="mt-1 flex items-center gap-1.5 text-sm text-neutral-600">
                <MapPin className="h-4 w-4 text-gold-dark" />
                {sellRequest.address}, {sellRequest.locality}, {sellRequest.city}
              </p>
            </div>
            <div className="text-left sm:text-right">
              <p className="text-xs uppercase tracking-wider text-neutral-500">
                Expected Price
              </p>
              <p className="font-heading text-2xl font-bold text-charcoal">
                {formatCurrency(sellRequest.expectedPrice)}
              </p>
            </div>
          </div>

          <dl className="mt-5 grid gap-4 text-sm sm:grid-cols-3">
            <div>
              <dt className="text-xs text-neutral-500">Property Type</dt>
              <dd className="font-semibold capitalize text-charcoal">
                {sellRequest.propertyType?.replace(/_/g, " ") || "—"}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-neutral-500">Area</dt>
              <dd className="font-semibold text-charcoal">
                {sellRequest.area ? `${sellRequest.area} sq.ft` : "—"}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-neutral-500">Listing Status</dt>
              <dd className="font-semibold text-charcoal">
                {sellRequest.convertedProperty?.publicationStatus ===
                "published" ? (
                  <Link
                    to={`/properties/${sellRequest.convertedProperty.slug}`}
                    className="text-bronze underline"
                  >
                    Published ({sellRequest.convertedProperty.propertyCode})
                  </Link>
                ) : (
                  "Under Company Evaluation"
                )}
              </dd>
            </div>
          </dl>

          {sellRequest.description && (
            <p className="mt-4 text-sm leading-relaxed text-neutral-700">
              {sellRequest.description}
            </p>
          )}

          {sellRequest.adminRemarks && (
            <div className="mt-4 rounded-xl border border-gold/30 bg-ivory p-3.5 text-xs text-charcoal">
              <strong>Coxora Advisory Note:</strong>{" "}
              {sellRequest.adminRemarks}
            </div>
          )}

          {sellRequest.images?.length > 0 && (
            <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {sellRequest.images.map((img, i) => (
                <img
                  key={img.url || i}
                  src={img.url}
                  alt={`${sellRequest.propertyTitle} ${i + 1}`}
                  className="h-28 w-full rounded-xl border border-beige object-cover"
                />
              ))}
            </div>
          )}
        </div>

        {/* Ownership Documents */}
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <h3 className="mb-3 font-heading text-lg font-semibold text-charcoal">
              Submit Ownership Document
            </h3>
            <DocumentUploader
              sellRequestId={sellRequest._id}
              defaultType="ownership_proof"
              onUploaded={loadSellRequest}
            />
          </div>

          <div className="lg:col-span-7">
            <h3 className="mb-3 font-heading text-lg font-semibold text-charcoal">
              Uploaded Documents ({documents?.length || 0})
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
              <div className="rounded-2xl border border-beige bg-white p-6 text-sm text-neutral-500">
                No ownership documents uploaded for this request yet.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
