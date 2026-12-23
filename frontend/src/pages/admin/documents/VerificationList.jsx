import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import DataTable from "../../../components/admin/DataTable";
import StatusBadge from "../../../components/admin/StatusBadge";
import Pagination from "../../../components/common/Pagination";
import { getAdminDocuments } from "../../../services/documentService";
import { formatDate } from "../../../utils/formatDate";

export default function VerificationList() {
  const [items, setItems] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);

  const load = useCallback(() => {
    setLoading(true);
    getAdminDocuments({ page, status: status || undefined })
      .then((data) => {
        setItems(data.items || []);
        setPagination(data.pagination || null);
      })
      .finally(() => setLoading(false));
  }, [page, status]);

  useEffect(() => {
    document.title = "Document Verification | Coxora Admin";
    load();
  }, [load]);

  const columns = [
    {
      key: "title",
      label: "Document",
      render: (row) => (
        <div>
          <p className="font-semibold text-charcoal">{row.title}</p>
          <p className="text-xs uppercase text-bronze">
            {row.documentType.replace(/_/g, " ")}
          </p>
          {row.originalFilename && (
            <p className="truncate text-[11px] text-neutral-500">
              {row.originalFilename}
            </p>
          )}
        </div>
      ),
    },
    {
      key: "owner",
      label: "Customer",
      render: (row) => (
        <div>
          <p className="font-medium text-charcoal">{row.owner?.fullName}</p>
          <p className="text-xs text-neutral-500">{row.owner?.email}</p>
        </div>
      ),
    },
    {
      key: "ref",
      label: "Linked Booking / Property",
      render: (row) => (
        <div>
          <p className="font-mono text-xs font-semibold text-charcoal">
            {row.booking?.bookingCode ||
              row.sellRequest?.sellRequestCode ||
              "General"}
          </p>
          {row.booking?.property?.title && (
            <p className="text-xs text-neutral-500">
              {row.booking.property.title}
            </p>
          )}
        </div>
      ),
    },
    {
      key: "status",
      label: "Status",
      render: (row) => <StatusBadge status={row.status} />,
    },
    {
      key: "date",
      label: "Uploaded",
      render: (row) => formatDate(row.createdAt),
    },
    {
      key: "action",
      label: "Review",
      render: (row) => (
        <Link
          to={`/admin/documents/${row._id}`}
          className="rounded-lg bg-charcoal px-3 py-1.5 text-xs font-semibold text-gold-light"
        >
          Inspect & Verify
        </Link>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold text-charcoal">
          Document Verification Queue
        </h1>
        <p className="text-sm text-neutral-600">
          Manually review customer-uploaded identity and ownership documents stored in encrypted private storage.
        </p>
      </div>

      <div className="rounded-2xl border border-beige bg-white p-4">
        <select
          value={status}
          onChange={(e) => {
            setStatus(e.target.value);
            setPage(1);
          }}
          className="cx-input max-w-xs"
        >
          <option value="">All Document Statuses</option>
          <option value="pending">Pending</option>
          <option value="under_review">Under Review</option>
          <option value="verified">Verified</option>
          <option value="rejected">Rejected</option>
          <option value="resubmission_required">Resubmission Required</option>
        </select>
      </div>

      <DataTable columns={columns} data={items} loading={loading} />
      <Pagination pagination={pagination} onPageChange={setPage} />
    </div>
  );
}
