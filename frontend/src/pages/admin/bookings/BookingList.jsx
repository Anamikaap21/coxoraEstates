import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import DataTable from "../../../components/admin/DataTable";
import StatusBadge from "../../../components/admin/StatusBadge";
import Pagination from "../../../components/common/Pagination";
import useDebounce from "../../../hooks/useDebounce";
import { getAdminBookings } from "../../../services/bookingService";
import { BOOKING_STATUS_FLOW } from "../../../utils/constants";
import { formatCurrency } from "../../../utils/formatCurrency";
import { formatDate } from "../../../utils/formatDate";

export default function BookingList() {
  const [items, setItems] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const debouncedSearch = useDebounce(search, 300);

  const load = useCallback(() => {
    setLoading(true);
    getAdminBookings({
      page,
      search: debouncedSearch || undefined,
      status: status || undefined,
    })
      .then((data) => {
        setItems(data.items || []);
        setPagination(data.pagination || null);
      })
      .finally(() => setLoading(false));
  }, [page, debouncedSearch, status]);

  useEffect(() => {
    document.title = "Bookings | Coxora Admin";
    load();
  }, [load]);

  const columns = [
    {
      key: "code",
      label: "Booking",
      render: (row) => (
        <div>
          <span className="font-mono text-xs font-semibold text-bronze">
            {row.bookingCode}
          </span>
          <p className="text-xs text-neutral-500">{formatDate(row.createdAt)}</p>
        </div>
      ),
    },
    {
      key: "customer",
      label: "Customer",
      render: (row) => (
        <div>
          <p className="font-semibold text-charcoal">{row.customerInfo?.fullName}</p>
          <p className="text-xs text-neutral-500">{row.customerInfo?.email}</p>
          <p className="text-xs text-neutral-500">{row.customerInfo?.mobile}</p>
        </div>
      ),
    },
    {
      key: "property",
      label: "Property",
      render: (row) => (
        <div>
          <p className="font-medium text-charcoal">{row.property?.title}</p>
          <p className="text-xs text-neutral-500">
            {[row.property?.locality, row.property?.city].filter(Boolean).join(", ")}
          </p>
          <p className="text-xs uppercase text-neutral-500">
            {row.transactionType} &bull; {formatCurrency(row.quotedAmount)}
          </p>
        </div>
      ),
    },
    {
      key: "documents",
      label: "Documents",
      render: (row) => (
        <div className="space-y-1">
          <p className="text-xs font-semibold text-charcoal">
            {row.documentCount ?? 0} uploaded
            {row.verifiedDocumentCount > 0
              ? ` (${row.verifiedDocumentCount} verified)`
              : ""}
          </p>
          <StatusBadge status={row.documentVerificationStatus || "pending"} />
        </div>
      ),
    },
    {
      key: "status",
      label: "Status",
      render: (row) => <StatusBadge status={row.status} />,
    },
    {
      key: "action",
      label: "Manage",
      render: (row) => (
        <Link
          to={`/admin/bookings/${row._id}`}
          className="rounded-lg bg-charcoal px-3 py-1.5 text-xs font-semibold text-gold-light"
        >
          Manage
        </Link>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold text-charcoal">
          Property Bookings
        </h1>
        <p className="text-sm text-neutral-600">
          Review customer requests, verify documents, confirm reservations, and record offline payments.
        </p>
      </div>

      <div className="grid gap-3 rounded-2xl border border-beige bg-white p-4 sm:grid-cols-2">
        <input
          type="text"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
          placeholder="Search booking code, customer name, email, or phone..."
          className="cx-input"
        />
        <select
          value={status}
          onChange={(e) => {
            setStatus(e.target.value);
            setPage(1);
          }}
          className="cx-input"
        >
          <option value="">All Statuses</option>
          {BOOKING_STATUS_FLOW.map((s) => (
            <option key={s} value={s}>
              {s.replace(/_/g, " ")}
            </option>
          ))}
        </select>
      </div>

      <DataTable columns={columns} data={items} loading={loading} />
      <Pagination pagination={pagination} onPageChange={setPage} />
    </div>
  );
}
