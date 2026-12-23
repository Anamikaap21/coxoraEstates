import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import DataTable from "../../../components/admin/DataTable";
import StatusBadge from "../../../components/admin/StatusBadge";
import Button from "../../../components/common/Button";
import ConfirmDialog from "../../../components/common/ConfirmDialog";
import Pagination from "../../../components/common/Pagination";
import { getAdminRentals, releaseRental } from "../../../services/rentalService";
import { formatCurrency } from "../../../utils/formatCurrency";
import { formatDate } from "../../../utils/formatDate";

export default function RentalManagement() {
  const [items, setItems] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [releaseTarget, setReleaseTarget] = useState(null);
  const [releasing, setReleasing] = useState(false);

  const load = useCallback(() => {
    setLoading(true);
    getAdminRentals({ page })
      .then((data) => {
        setItems(data.items || []);
        setPagination(data.pagination || null);
      })
      .finally(() => setLoading(false));
  }, [page]);

  useEffect(() => {
    document.title = "Rental Management | Coxora Admin";
    load();
  }, [load]);

  const handleRelease = async () => {
    if (!releaseTarget) return;
    try {
      setReleasing(true);
      await releaseRental(releaseTarget._id, { status: "completed" });
      toast.success("Rental closed and property marked available again");
      setReleaseTarget(null);
      load();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setReleasing(false);
    }
  };

  const columns = [
    {
      key: "property",
      label: "Property",
      render: (row) => (
        <div>
          <p className="font-semibold text-charcoal">{row.property?.title}</p>
          <p className="text-xs text-neutral-500">{row.property?.propertyCode}</p>
        </div>
      ),
    },
    {
      key: "tenant",
      label: "Tenant",
      render: (row) => (
        <div>
          <p className="font-medium text-charcoal">{row.tenant?.fullName}</p>
          <p className="text-xs text-neutral-500">{row.tenant?.mobile}</p>
        </div>
      ),
    },
    {
      key: "rent",
      label: "Monthly Rent",
      render: (row) => formatCurrency(row.monthlyRent),
    },
    {
      key: "dates",
      label: "Lease Period",
      render: (row) =>
        `${formatDate(row.leaseStartDate)} – ${formatDate(row.leaseEndDate)}`,
    },
    {
      key: "status",
      label: "Status",
      render: (row) => <StatusBadge status={row.status} />,
    },
    {
      key: "action",
      label: "Action",
      render: (row) =>
        row.status === "active" ? (
          <Button
            size="sm"
            variant="outline"
            onClick={() => setReleaseTarget(row)}
          >
            End Lease & Re-list Available
          </Button>
        ) : (
          <span className="text-xs text-neutral-500">Closed</span>
        ),
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold text-charcoal">
          Rental Portfolio Management
        </h1>
        <p className="text-sm text-neutral-600">
          Monitor active leases and make properties available again once a rental period ends without deleting history.
        </p>
      </div>

      <DataTable columns={columns} data={items} loading={loading} />
      <Pagination pagination={pagination} onPageChange={setPage} />

      <ConfirmDialog
        isOpen={Boolean(releaseTarget)}
        onClose={() => setReleaseTarget(null)}
        onConfirm={handleRelease}
        loading={releasing}
        variant="primary"
        title="Close Rental & Make Property Available"
        message={`Mark lease for "${releaseTarget?.property?.title}" as completed and restore property availability to Available? Rental history will remain preserved.`}
        confirmLabel="Confirm & Make Available"
      />
    </div>
  );
}
