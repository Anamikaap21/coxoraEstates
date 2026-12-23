import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import DataTable from "../../../components/admin/DataTable";
import StatusBadge from "../../../components/admin/StatusBadge";
import Pagination from "../../../components/common/Pagination";
import useDebounce from "../../../hooks/useDebounce";
import { getAdminCustomers } from "../../../services/customerService";
import { formatDate } from "../../../utils/formatDate";

export default function CustomerList() {
  const [items, setItems] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const debouncedSearch = useDebounce(search, 300);

  const load = useCallback(() => {
    setLoading(true);
    getAdminCustomers({ page, search: debouncedSearch || undefined })
      .then((data) => {
        setItems(data.items || []);
        setPagination(data.pagination || null);
      })
      .finally(() => setLoading(false));
  }, [page, debouncedSearch]);

  useEffect(() => {
    document.title = "Customers | Coxora Admin";
    load();
  }, [load]);

  const columns = [
    {
      key: "name",
      label: "Customer",
      render: (row) => (
        <div>
          <p className="font-semibold text-charcoal">{row.fullName}</p>
          <p className="text-xs text-neutral-500">{row.email}</p>
        </div>
      ),
    },
    { key: "mobile", label: "Mobile" },
    {
      key: "verified",
      label: "Email Verified",
      render: (row) => (row.isEmailVerified ? "Verified" : "Pending"),
    },
    {
      key: "status",
      label: "Account",
      render: (row) => (
        <StatusBadge status={row.isActive ? "active" : "closed"} />
      ),
    },
    {
      key: "joined",
      label: "Joined",
      render: (row) => formatDate(row.createdAt),
    },
    {
      key: "action",
      label: "Profile",
      render: (row) => (
        <Link
          to={`/admin/customers/${row._id}`}
          className="rounded-lg bg-charcoal px-3 py-1.5 text-xs font-semibold text-gold-light"
        >
          View Details
        </Link>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold text-charcoal">
          Registered Customers
        </h1>
        <p className="text-sm text-neutral-600">
          Inspect customer profiles, bookings, documents, and account status.
        </p>
      </div>

      <div className="rounded-2xl border border-beige bg-white p-4">
        <input
          type="text"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
          placeholder="Search customer name, email, or mobile..."
          className="cx-input max-w-md"
        />
      </div>

      <DataTable columns={columns} data={items} loading={loading} />
      <Pagination pagination={pagination} onPageChange={setPage} />
    </div>
  );
}
