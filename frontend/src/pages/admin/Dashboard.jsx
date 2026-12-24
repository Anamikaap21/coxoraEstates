import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Activity,
  Building2,
  CalendarCheck,
  CheckCircle2,
  FileWarning,
  Home,
  MessageSquare,
  ScrollText,
  Sparkles,
  Tag,
  Users,
} from "lucide-react";
import DashboardCharts from "../../components/admin/DashboardCharts";
import StatCard from "../../components/admin/StatCard";
import StatusBadge from "../../components/admin/StatusBadge";
import Loader from "../../components/common/Loader";
import useAdminAuth from "../../hooks/useAdminAuth";
import { getAdminDashboard } from "../../services/dashboardService";
import { formatPropertyPrice } from "../../utils/formatCurrency";
import { formatDate } from "../../utils/formatDate";

export default function AdminDashboard() {
  const { user } = useAdminAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    document.title = "Admin Dashboard | Coxora Estates";
    getAdminDashboard()
      .then(setData)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Loader label="Loading Coxora analytics..." />;

  const s = data?.stats || {};
  const todayFormatted = new Date().toLocaleDateString("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return (
    <div className="space-y-8">
      <div className="relative overflow-hidden rounded-2xl border border-gold/40 bg-charcoal p-6 text-ivory shadow-luxury sm:p-8">
        <img
          src="/images/backgrounds/bg-dashboard-banner.webp"
          alt="Coxora Estates architecture"
          className="absolute inset-0 h-full w-full object-cover opacity-25"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-charcoal/95 via-charcoal/80 to-charcoal/55" />

        <div className="relative z-10 flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="text-xs font-semibold uppercase tracking-[0.2em] text-gold">
                {todayFormatted}
              </span>
              {data?.presentationMode && (
                <span className="inline-flex items-center gap-1 rounded-full border border-gold/50 bg-gold/15 px-2.5 py-0.5 text-[10px] font-semibold text-gold-light">
                  <Sparkles className="h-3 w-3" /> Presentation / Demo Mode
                </span>
              )}
            </div>
            <h1 className="mt-2 font-heading text-2xl font-bold text-white sm:text-3xl">
              Welcome back, {user?.fullName || "Administrator"}
            </h1>
            <p className="mt-1 text-sm text-neutral-300">
              Live portfolio, booking, verification, and enquiry metrics from the <code className="text-gold-light">coxoraEstates</code> database.
            </p>
          </div>

          <Link
            to="/admin/properties/add"
            className="rounded-lg bg-gold px-5 py-2.5 text-xs font-semibold text-charcoal shadow-gold transition hover:bg-gold-muted"
          >
            + Add Property
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3.5 min-[380px]:grid-cols-2 sm:gap-4 lg:grid-cols-4 xl:grid-cols-6">
        <StatCard title="Total Properties" value={s.totalProperties} icon={Building2} />
        <StatCard title="Published" value={s.publishedProperties} icon={Home} />
        <StatCard title="Available" value={s.availableProperties} icon={CheckCircle2} />
        <StatCard title="Sale / Rent" value={`${s.propertiesForSale || 0} / ${s.propertiesForRent || 0}`} icon={Building2} />
        <StatCard title="Sold / Rented" value={`${s.soldProperties || 0} / ${s.rentedProperties || 0}`} icon={CheckCircle2} accent="dark" />
        <StatCard title="Customers" value={s.totalCustomers} icon={Users} />
        <StatCard title="Total Bookings" value={s.totalBookings} icon={ScrollText} />
        <StatCard title="Pending / Confirmed" value={`${s.pendingBookings || 0} / ${s.confirmedBookings || 0}`} icon={ScrollText} />
        <StatCard title="Pending Docs" value={s.pendingDocuments} icon={FileWarning} />
        <StatCard title="New Enquiries" value={s.newEnquiries} icon={MessageSquare} />
        <StatCard title="Upcoming Visits" value={s.upcomingSiteVisits} icon={CalendarCheck} />
        <StatCard title="Pending Sell Req" value={s.pendingSellRequests} icon={Tag} />
      </div>

      <DashboardCharts charts={data?.charts} />

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-beige bg-white p-5 shadow-sm">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="font-heading text-lg font-semibold text-charcoal">
              Recent Bookings
            </h3>
            <Link to="/admin/bookings" className="text-xs font-semibold text-bronze hover:underline">
              View All
            </Link>
          </div>
          <div className="space-y-3">
            {data?.recent?.bookings?.length > 0 ? (
              data.recent.bookings.map((b) => (
                <Link
                  key={b._id}
                  to={`/admin/bookings/${b._id}`}
                  className="flex items-center justify-between rounded-xl border border-beige p-3 transition hover:bg-ivory"
                >
                  <div>
                    <p className="text-sm font-semibold text-charcoal">
                      {b.bookingCode} &bull; {b.customerInfo?.fullName}
                    </p>
                    <p className="text-xs text-neutral-500">
                      {b.property?.title} &bull; {formatDate(b.createdAt)}
                    </p>
                  </div>
                  <StatusBadge status={b.status} />
                </Link>
              ))
            ) : (
              <p className="text-sm text-neutral-500">No bookings yet.</p>
            )}
          </div>
        </div>

        <div className="rounded-2xl border border-beige bg-white p-5 shadow-sm">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="font-heading text-lg font-semibold text-charcoal">
              Pending Document Verifications
            </h3>
            <Link to="/admin/documents" className="text-xs font-semibold text-bronze hover:underline">
              Review Queue
            </Link>
          </div>
          <div className="space-y-3">
            {data?.recent?.pendingDocuments?.length > 0 ? (
              data.recent.pendingDocuments.map((doc) => (
                <Link
                  key={doc._id}
                  to={`/admin/documents/${doc._id}`}
                  className="flex items-center justify-between rounded-xl border border-beige p-3 transition hover:bg-ivory"
                >
                  <div>
                    <p className="text-sm font-semibold text-charcoal">
                      {doc.title}
                    </p>
                    <p className="text-xs text-neutral-500">
                      {doc.owner?.fullName} &bull; {doc.documentType.replace(/_/g, " ")}
                    </p>
                  </div>
                  <StatusBadge status={doc.status} />
                </Link>
              ))
            ) : (
              <p className="text-sm text-neutral-500">All documents reviewed.</p>
            )}
          </div>
        </div>

        <div className="rounded-2xl border border-beige bg-white p-5 shadow-sm">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="font-heading text-lg font-semibold text-charcoal">
              Recently Added Properties
            </h3>
            <Link to="/admin/properties" className="text-xs font-semibold text-bronze hover:underline">
              Manage Portfolio
            </Link>
          </div>
          <div className="space-y-3">
            {data?.recent?.recentlyAddedProperties?.length > 0 ? (
              data.recent.recentlyAddedProperties.map((prop) => (
                <Link
                  key={prop._id}
                  to={`/admin/properties/${prop._id}/edit`}
                  className="flex items-center justify-between rounded-xl border border-beige p-3 transition hover:bg-ivory"
                >
                  <div>
                    <p className="text-sm font-semibold text-charcoal">
                      {prop.title}
                    </p>
                    <p className="text-xs text-neutral-500">
                      {prop.propertyCode} &bull; {prop.category?.name} &bull;{" "}
                      {formatPropertyPrice(prop)}
                      {prop.listingPurpose === "rent" && Number(prop.monthlyRent || 0) > 0
                        ? "/mo"
                        : ""}
                    </p>
                  </div>
                  <StatusBadge status={prop.availabilityStatus} />
                </Link>
              ))
            ) : (
              <p className="text-sm text-neutral-500">No properties added yet.</p>
            )}
          </div>
        </div>

        <div className="rounded-2xl border border-beige bg-white p-5 shadow-sm">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="font-heading text-lg font-semibold text-charcoal">
              Upcoming Site Visits
            </h3>
            <Link to="/admin/site-visits" className="text-xs font-semibold text-bronze hover:underline">
              Manage Visits
            </Link>
          </div>
          <div className="space-y-3">
            {data?.recent?.upcomingSiteVisits?.length > 0 ? (
              data.recent.upcomingSiteVisits.map((v) => (
                <div
                  key={v._id}
                  className="flex items-center justify-between rounded-xl border border-beige p-3"
                >
                  <div>
                    <p className="text-sm font-semibold text-charcoal">
                      {v.visitorName} &bull; {v.property?.title}
                    </p>
                    <p className="text-xs text-neutral-500">
                      {formatDate(v.preferredDate)} &bull; {v.preferredTime}
                    </p>
                  </div>
                  <StatusBadge status={v.status} />
                </div>
              ))
            ) : (
              <p className="text-sm text-neutral-500">No upcoming visits.</p>
            )}
          </div>
        </div>

        <div className="rounded-2xl border border-beige bg-white p-5 shadow-sm">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="font-heading text-lg font-semibold text-charcoal">
              Recent Enquiries
            </h3>
            <Link to="/admin/enquiries" className="text-xs font-semibold text-bronze hover:underline">
              Open CRM
            </Link>
          </div>
          <div className="space-y-3">
            {data?.recent?.enquiries?.length > 0 ? (
              data.recent.enquiries.map((enq) => (
                <Link
                  key={enq._id}
                  to={`/admin/enquiries/${enq._id}`}
                  className="flex items-center justify-between rounded-xl border border-beige p-3 transition hover:bg-ivory"
                >
                  <div>
                    <p className="text-sm font-semibold text-charcoal">
                      {enq.fullName} ({enq.enquiryCode})
                    </p>
                    <p className="text-xs text-neutral-500">
                      {enq.enquiryType.replace(/_/g, " ")} &bull; {formatDate(enq.createdAt)}
                    </p>
                  </div>
                  <StatusBadge status={enq.status} />
                </Link>
              ))
            ) : (
              <p className="text-sm text-neutral-500">No enquiries yet.</p>
            )}
          </div>
        </div>

        <div className="rounded-2xl border border-beige bg-white p-5 shadow-sm">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="flex items-center gap-2 font-heading text-lg font-semibold text-charcoal">
              <Activity className="h-4 w-4 text-gold-dark" /> Recent Activity Timeline
            </h3>
          </div>
          <div className="space-y-3">
            {data?.recent?.recentActivity?.length > 0 ? (
              data.recent.recentActivity.map((act) => (
                <div
                  key={act._id}
                  className="flex items-start justify-between gap-3 border-l-2 border-gold/50 pl-3 text-xs"
                >
                  <div>
                    <p className="font-semibold text-charcoal">
                      {act.action.replace(/_/g, " ")}
                    </p>
                    <p className="text-neutral-500">
                      {act.resourceType} &bull;{" "}
                      {act.actor?.fullName || act.actorRole || "System"}
                    </p>
                  </div>
                  <span className="shrink-0 text-[11px] text-neutral-400">
                    {formatDate(act.createdAt, true)}
                  </span>
                </div>
              ))
            ) : (
              <p className="text-sm text-neutral-500">No recent audit activity.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
