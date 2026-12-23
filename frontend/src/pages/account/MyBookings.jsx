import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import AccountPageHeader from "../../components/account/AccountPageHeader";
import BookingCard from "../../components/account/BookingCard";
import EmptyState from "../../components/common/EmptyState";
import Loader from "../../components/common/Loader";
import Pagination from "../../components/common/Pagination";
import { getMyBookings } from "../../services/bookingService";

const BOOKING_FILTERS = [
  { key: "all", label: "All Bookings" },
  {
    key: "active",
    label: "Active Bookings",
    statuses: [
      "submitted",
      "under_review",
      "document_verification_pending",
      "documents_verified",
      "document_resubmission_required",
      "site_visit_scheduled",
      "agreement_pending",
      "payment_pending",
      "on_hold",
    ],
  },
  { key: "confirmed", label: "Confirmed Bookings", statuses: ["confirmed"] },
  { key: "completed", label: "Completed Bookings", statuses: ["completed"] },
  {
    key: "cancelled",
    label: "Cancelled & Rejected",
    statuses: ["cancelled", "rejected"],
  },
];

export default function MyBookings() {
  const [bookings, setBookings] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [page, setPage] = useState(1);
  const [activeTab, setActiveTab] = useState("all");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    document.title = "My Bookings | Coxora Estates";
    setLoading(true);
    getMyBookings({ page, limit: 20 })
      .then((data) => {
        setBookings(data.items || []);
        setPagination(data.pagination || null);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [page]);

  const filteredBookings = useMemo(() => {
    const filterDef = BOOKING_FILTERS.find((f) => f.key === activeTab);
    if (!filterDef || !filterDef.statuses) return bookings;
    return bookings.filter((b) => filterDef.statuses.includes(b.status));
  }, [bookings, activeTab]);

  return (
    <div>
      <AccountPageHeader
        title="My Property Bookings"
        subtitle="Track your property booking requests, verification progress, and site visits."
        breadcrumbLabel="My Bookings"
        action={
          <Link
            to="/properties"
            className="inline-block rounded-lg bg-gold px-4 py-2 text-xs font-semibold text-charcoal transition hover:bg-gold-dark hover:text-white"
          >
            Explore Properties
          </Link>
        }
      />

      <div className="cx-container space-y-6 py-10">
        {/* Status Filter Tabs */}
        <div className="flex flex-wrap gap-2">
          {BOOKING_FILTERS.map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveTab(tab.key)}
              className={`rounded-full border px-4 py-1.5 text-xs font-semibold transition ${
                activeTab === tab.key
                  ? "border-charcoal bg-charcoal text-gold-light"
                  : "border-beige bg-white text-neutral-700 hover:border-gold hover:text-charcoal"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {loading ? (
          <Loader label="Loading your bookings..." />
        ) : filteredBookings.length === 0 ? (
          <EmptyState
            title={
              bookings.length === 0
                ? "No booking requests yet"
                : "No bookings in this status"
            }
            description={
              bookings.length === 0
                ? "Explore our curated buy and rent properties to submit a booking request."
                : "Try switching tabs or viewing all bookings."
            }
            action={
              <Link
                to="/properties"
                className="rounded-lg bg-gold px-5 py-2.5 text-sm font-semibold text-charcoal"
              >
                Explore Properties
              </Link>
            }
          />
        ) : (
          <div className="space-y-4">
            {filteredBookings.map((booking) => (
              <BookingCard key={booking._id} booking={booking} />
            ))}
          </div>
        )}

        <Pagination pagination={pagination} onPageChange={setPage} />
      </div>
    </div>
  );
}
