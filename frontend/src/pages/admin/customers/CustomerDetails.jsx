import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import toast from "react-hot-toast";
import StatusBadge from "../../../components/admin/StatusBadge";
import Button from "../../../components/common/Button";
import Loader from "../../../components/common/Loader";
import {
  getAdminCustomerById,
  updateCustomerStatus,
} from "../../../services/customerService";
import { formatDate } from "../../../utils/formatDate";

export default function CustomerDetails() {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [toggling, setToggling] = useState(false);

  const load = useCallback(() => {
    setLoading(true);
    getAdminCustomerById(id)
      .then(setData)
      .catch((err) => toast.error(err.message))
      .finally(() => setLoading(false));
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  const handleToggleActive = async () => {
    try {
      setToggling(true);
      await updateCustomerStatus(id, !data.customer.isActive);
      toast.success("Customer account status updated");
      load();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setToggling(false);
    }
  };

  if (loading) return <Loader label="Loading customer profile..." />;
  if (!data?.customer) return <p className="text-sm">Customer not found.</p>;

  const { customer, bookings, sellRequests, siteVisits, documents } = data;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4 rounded-2xl border border-beige bg-white p-6">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="font-heading text-2xl font-bold text-charcoal">
              {customer.fullName}
            </h1>
            <StatusBadge status={customer.isActive ? "active" : "closed"} />
          </div>
          <p className="mt-1 text-sm text-neutral-600">
            {customer.email} &bull; {customer.mobile}
          </p>
          <p className="mt-1 text-xs text-neutral-500">
            {[customer.address, customer.city, customer.state]
              .filter(Boolean)
              .join(", ") || "No address provided"}
          </p>
        </div>

        <Button
          variant={customer.isActive ? "danger" : "primary"}
          size="sm"
          loading={toggling}
          onClick={handleToggleActive}
        >
          {customer.isActive ? "Deactivate Account" : "Activate Account"}
        </Button>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-beige bg-white p-5">
          <h2 className="mb-3 font-heading text-lg font-semibold text-charcoal">
            Bookings ({bookings?.length || 0})
          </h2>
          <div className="space-y-2">
            {bookings?.map((b) => (
              <Link
                key={b._id}
                to={`/admin/bookings/${b._id}`}
                className="flex items-center justify-between rounded-xl border border-beige p-3 text-xs hover:bg-ivory"
              >
                <span>
                  <strong>{b.bookingCode}</strong> &bull; {b.property?.title}
                </span>
                <StatusBadge status={b.status} />
              </Link>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-beige bg-white p-5">
          <h2 className="mb-3 font-heading text-lg font-semibold text-charcoal">
            Documents ({documents?.length || 0})
          </h2>
          <div className="space-y-2">
            {documents?.map((d) => (
              <Link
                key={d._id}
                to={`/admin/documents/${d._id}`}
                className="flex items-center justify-between rounded-xl border border-beige p-3 text-xs hover:bg-ivory"
              >
                <span>
                  <strong>{d.title}</strong> ({d.documentType.replace(/_/g, " ")})
                </span>
                <StatusBadge status={d.status} />
              </Link>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-beige bg-white p-5">
          <h2 className="mb-3 font-heading text-lg font-semibold text-charcoal">
            Sell Requests ({sellRequests?.length || 0})
          </h2>
          <div className="space-y-2">
            {sellRequests?.map((sr) => (
              <Link
                key={sr._id}
                to={`/admin/sell-requests/${sr._id}`}
                className="flex items-center justify-between rounded-xl border border-beige p-3 text-xs hover:bg-ivory"
              >
                <span>
                  <strong>{sr.sellRequestCode}</strong> &bull; {sr.propertyTitle}
                </span>
                <StatusBadge status={sr.status} />
              </Link>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-beige bg-white p-5">
          <h2 className="mb-3 font-heading text-lg font-semibold text-charcoal">
            Site Visits ({siteVisits?.length || 0})
          </h2>
          <div className="space-y-2">
            {siteVisits?.map((sv) => (
              <div
                key={sv._id}
                className="flex items-center justify-between rounded-xl border border-beige p-3 text-xs"
              >
                <span>
                  <strong>{sv.visitCode}</strong> &bull; {sv.property?.title} (
                  {formatDate(sv.preferredDate)})
                </span>
                <StatusBadge status={sv.status} />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
