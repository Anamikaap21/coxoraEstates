import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import DataTable from "../../../components/admin/DataTable";
import StatusBadge from "../../../components/admin/StatusBadge";
import Pagination from "../../../components/common/Pagination";
import { getAdminSellRequests } from "../../../services/sellRequestService";
import { formatCurrency } from "../../../utils/formatCurrency";
import { formatDate } from "../../../utils/formatDate";

export default function SellRequestList() {
  const [items, setItems] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);

  const load = useCallback(() => {
    setLoading(true);
    getAdminSellRequests({ page, status: status || undefined })
      .then((data) => {
        setItems(data.items || []);
        setPagination(data.pagination || null);
      })
      .finally(() => setLoading(false));
  }, [page, status]);

  useEffect(() => {
    document.title = "Sell Requests | Coxora Admin";
    load();
  }, [load]);

  const columns = [
    {
      key: "code",
      label: "Request",
      render: (row) => (
        <div>
          <span className="font-mono text-xs font-semibold text-bronze">
            {row.sellRequestCode}
          </span>
          <p className="font-semibold text-charcoal">{row.propertyTitle}</p>
          <p className="text-xs text-neutral-500">
            {row.locality}, {row.city}
          </p>
        </div>
      ),
    },
    {
      key: "owner",
      label: "Owner",
      render: (row) => (
        <div>
          <p className="font-medium text-charcoal">{row.ownerName}</p>
          <p className="text-xs text-neutral-500">{row.mobile}</p>
        </div>
      ),
    },
    {
      key: "price",
      label: "Expected Price",
      render: (row) => formatCurrency(row.expectedPrice),
    },
    {
      key: "status",
      label: "Status",
      render: (row) => <StatusBadge status={row.status} />,
    },
    {
      key: "date",
      label: "Submitted",
      render: (row) => formatDate(row.createdAt),
    },
    {
      key: "action",
      label: "Review",
      render: (row) => (
        <Link
          to={`/admin/sell-requests/${row._id}`}
          className="rounded-lg bg-charcoal px-3 py-1.5 text-xs font-semibold text-gold-light"
        >
          Inspect
        </Link>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold text-charcoal">
          Property Selling Requests
        </h1>
        <p className="text-sm text-neutral-600">
          Evaluate owner submissions, verify ownership documents, and convert approved properties into draft listings.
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
          <option value="">All Statuses</option>
          <option value="new">New</option>
          <option value="under_review">Under Review</option>
          <option value="documents_pending">Documents Pending</option>
          <option value="inspection_scheduled">Inspection Scheduled</option>
          <option value="approved">Approved</option>
          <option value="rejected">Rejected</option>
          <option value="converted_to_listing">Converted to Listing</option>
          <option value="closed">Closed</option>
        </select>
      </div>

      <DataTable columns={columns} data={items} loading={loading} />
      <Pagination pagination={pagination} onPageChange={setPage} />
    </div>
  );
}
