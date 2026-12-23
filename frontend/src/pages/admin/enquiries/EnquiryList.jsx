import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import DataTable from "../../../components/admin/DataTable";
import StatusBadge from "../../../components/admin/StatusBadge";
import Pagination from "../../../components/common/Pagination";
import useDebounce from "../../../hooks/useDebounce";
import { getAdminEnquiries } from "../../../services/enquiryService";
import { formatDate } from "../../../utils/formatDate";

export default function EnquiryList() {
  const [items, setItems] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const debouncedSearch = useDebounce(search, 300);

  const load = useCallback(() => {
    setLoading(true);
    getAdminEnquiries({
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
    document.title = "Enquiries CRM | Coxora Admin";
    load();
  }, [load]);

  const columns = [
    {
      key: "code",
      label: "Ref",
      render: (row) => (
        <span className="font-mono text-xs font-semibold text-bronze">
          {row.enquiryCode}
        </span>
      ),
    },
    {
      key: "contact",
      label: "Customer",
      render: (row) => (
        <div>
          <p className="font-semibold text-charcoal">{row.fullName}</p>
          <p className="text-xs text-neutral-500">
            {row.email} &bull; {row.mobile}
          </p>
        </div>
      ),
    },
    {
      key: "type",
      label: "Type",
      render: (row) => (
        <span className="capitalize">
          {row.enquiryType.replace(/_/g, " ")}
        </span>
      ),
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
      label: "Manage",
      render: (row) => (
        <Link
          to={`/admin/enquiries/${row._id}`}
          className="rounded-lg bg-charcoal px-3 py-1.5 text-xs font-semibold text-gold-light"
        >
          Follow Up
        </Link>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold text-charcoal">
          Enquiry Management
        </h1>
        <p className="text-sm text-neutral-600">
          Track inbound enquiries, schedule follow-ups, and convert leads.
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
          placeholder="Search enquiry code, name, email, or location..."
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
          <option value="new">New</option>
          <option value="contacted">Contacted</option>
          <option value="follow_up_required">Follow-up Required</option>
          <option value="interested">Interested</option>
          <option value="converted">Converted</option>
          <option value="closed">Closed</option>
        </select>
      </div>

      <DataTable columns={columns} data={items} loading={loading} />
      <Pagination pagination={pagination} onPageChange={setPage} />
    </div>
  );
}
