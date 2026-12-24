import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Edit3, Eye, Plus, Trash2 } from "lucide-react";
import toast from "react-hot-toast";
import DataTable from "../../../components/admin/DataTable";
import StatusBadge from "../../../components/admin/StatusBadge";
import Button from "../../../components/common/Button";
import ConfirmDialog from "../../../components/common/ConfirmDialog";
import Pagination from "../../../components/common/Pagination";
import useDebounce from "../../../hooks/useDebounce";
import {
  deleteProperty,
  getAdminProperties,
  updatePropertyPublish,
} from "../../../services/propertyService";
import {
  formatPropertyLocation,
  formatPropertyPrice,
} from "../../../utils/formatCurrency";

export default function PropertyList() {
  const [items, setItems] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [purpose, setPurpose] = useState("");
  const [pubFilter, setPubFilter] = useState("");
  const [page, setPage] = useState(1);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const debouncedSearch = useDebounce(search, 300);

  const load = useCallback(() => {
    setLoading(true);
    getAdminProperties({
      page,
      search: debouncedSearch || undefined,
      listingPurpose: purpose || undefined,
      publicationStatus: pubFilter || undefined,
    })
      .then((data) => {
        setItems(data.items || []);
        setPagination(data.pagination || null);
      })
      .catch((err) => toast.error(err.message))
      .finally(() => setLoading(false));
  }, [page, debouncedSearch, purpose, pubFilter]);

  useEffect(() => {
    document.title = "Manage Properties | Coxora Admin";
    load();
  }, [load]);

  const handleTogglePublish = async (prop) => {
    const next = prop.publicationStatus === "published" ? "unpublished" : "published";
    try {
      await updatePropertyPublish(prop._id, next);
      toast.success(`Property ${next}`);
      load();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteProperty(deleteTarget._id);
      toast.success("Property archived");
      setDeleteTarget(null);
      load();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const columns = [
    {
      key: "code",
      label: "Property",
      render: (row) => (
        <div>
          <span className="font-mono text-xs font-semibold text-bronze">
            {row.propertyCode}
          </span>
          <p className="font-semibold text-charcoal">{row.title}</p>
          <p className="text-xs text-neutral-500">
            {formatPropertyLocation(row)}
          </p>
        </div>
      ),
    },
    {
      key: "category",
      label: "Category",
      render: (row) => row.category?.name || "—",
    },
    {
      key: "price",
      label: "Price / Rent",
      render: (row) => {
        const label = formatPropertyPrice(row);
        return row.listingPurpose === "rent" && label !== "Price on Request"
          ? `${label} /mo`
          : label;
      },
    },
    {
      key: "publication",
      label: "Publication",
      render: (row) => <StatusBadge status={row.publicationStatus} />,
    },
    {
      key: "availability",
      label: "Availability",
      render: (row) => <StatusBadge status={row.availabilityStatus} />,
    },
    {
      key: "actions",
      label: "Actions",
      render: (row) => (
        <div className="flex items-center gap-2">
          <Button
            size="sm"
            variant="outline"
            onClick={() => handleTogglePublish(row)}
          >
            {row.publicationStatus === "published" ? "Unpublish" : "Publish"}
          </Button>
          <Link
            to={`/admin/properties/${row._id}/edit`}
            className="rounded-lg border border-beige p-2 text-charcoal hover:border-gold"
            title="Edit"
          >
            <Edit3 className="h-4 w-4" />
          </Link>
          {row.publicationStatus === "published" && (
            <Link
              to={`/properties/${row.slug}`}
              target="_blank"
              className="rounded-lg border border-beige p-2 text-charcoal hover:border-gold"
              title="View Public Page"
            >
              <Eye className="h-4 w-4" />
            </Link>
          )}
          <button
            type="button"
            onClick={() => setDeleteTarget(row)}
            className="rounded-lg border border-beige p-2 text-red-600 hover:bg-red-50"
            title="Archive"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-bold text-charcoal">
            Property Portfolio
          </h1>
          <p className="text-sm text-neutral-600">
            Create, edit, upload imagery, publish, and manage availability.
          </p>
        </div>
        <Link
          to="/admin/properties/add"
          className="inline-flex items-center gap-1.5 rounded-lg bg-gold px-4 py-2.5 text-xs font-semibold text-charcoal"
        >
          <Plus className="h-4 w-4" /> Add Property
        </Link>
      </div>

      <div className="grid gap-3 rounded-2xl border border-beige bg-white p-4 sm:grid-cols-3">
        <input
          type="text"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
          placeholder="Search by title, ID, or city..."
          className="cx-input"
        />
        <select
          value={purpose}
          onChange={(e) => {
            setPurpose(e.target.value);
            setPage(1);
          }}
          className="cx-input"
        >
          <option value="">All Purposes</option>
          <option value="unassigned">Pending / Unassigned</option>
          <option value="sale">Sale</option>
          <option value="rent">Rent</option>
        </select>
        <select
          value={pubFilter}
          onChange={(e) => {
            setPubFilter(e.target.value);
            setPage(1);
          }}
          className="cx-input"
        >
          <option value="">All Publication Statuses</option>
          <option value="draft">Draft</option>
          <option value="published">Published</option>
          <option value="unpublished">Unpublished</option>
        </select>
      </div>

      <DataTable columns={columns} data={items} loading={loading} />
      <Pagination pagination={pagination} onPageChange={setPage} />

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Archive Property"
        message={`Archive "${deleteTarget?.title}"? Existing booking history will be preserved.`}
        confirmLabel="Archive Property"
      />
    </div>
  );
}
