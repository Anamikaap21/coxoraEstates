import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, MapPin, Plus } from "lucide-react";
import AccountPageHeader from "../../components/account/AccountPageHeader";
import StatusBadge from "../../components/admin/StatusBadge";
import EmptyState from "../../components/common/EmptyState";
import Loader from "../../components/common/Loader";
import { getMySellRequests } from "../../services/sellRequestService";
import { formatCurrency } from "../../utils/formatCurrency";
import { formatDate } from "../../utils/formatDate";

export default function MySellRequests() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    document.title = "My Sell Requests | Coxora Estates";
    getMySellRequests()
      .then((data) => setItems(data.items || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <AccountPageHeader
        title="My Property Selling Requests"
        subtitle="Track valuation, ownership verification, and listing publication status."
        breadcrumbLabel="Sell Requests"
        action={
          <Link
            to="/sell"
            className="inline-flex items-center gap-1.5 rounded-lg bg-gold px-4 py-2 text-xs font-semibold text-charcoal transition hover:bg-gold-dark hover:text-white"
          >
            <Plus className="h-3.5 w-3.5" /> Submit New Property
          </Link>
        }
      />

      <div className="cx-container py-10">
        {loading ? (
          <Loader label="Loading selling requests..." />
        ) : items.length === 0 ? (
          <EmptyState
            title="No property selling requests"
            description="Submit your property details directly to Coxora Estates for evaluation."
            action={
              <Link
                to="/sell"
                className="rounded-lg bg-gold px-5 py-2.5 text-sm font-semibold text-charcoal"
              >
                Submit a Property
              </Link>
            }
          />
        ) : (
          <div className="space-y-4">
            {items.map((req) => {
              const thumb =
                req.images?.[0]?.url ||
                req.convertedProperty?.coverImage?.url ||
                "/images/placeholders/property-placeholder.webp";
              return (
                <article
                  key={req._id}
                  className="flex flex-col overflow-hidden rounded-2xl border border-beige bg-white shadow-sm transition hover:border-gold/50 md:flex-row"
                >
                  <div className="h-44 w-full shrink-0 overflow-hidden bg-ivory md:h-auto md:w-52">
                    <img
                      src={thumb}
                      alt={req.propertyTitle}
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="flex flex-1 flex-col justify-between gap-3 p-5">
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-mono text-xs font-semibold text-bronze">
                          {req.sellRequestCode}
                        </span>
                        <StatusBadge status={req.status} />
                      </div>
                      <h3 className="font-heading text-lg font-bold text-charcoal">
                        {req.propertyTitle}
                      </h3>
                      <p className="flex flex-wrap items-center gap-x-3 text-xs text-neutral-600">
                        <span className="flex items-center gap-1">
                          <MapPin className="h-3.5 w-3.5 text-gold-dark" />
                          {req.locality}, {req.city}
                        </span>
                        <span>
                          Expected:{" "}
                          <strong className="text-charcoal">
                            {formatCurrency(req.expectedPrice)}
                          </strong>
                        </span>
                        <span>Submitted {formatDate(req.createdAt)}</span>
                      </p>
                      {req.adminRemarks && (
                        <p className="mt-2 rounded-lg bg-ivory p-2.5 text-xs text-charcoal">
                          <strong>Coxora Advisory Note:</strong>{" "}
                          {req.adminRemarks}
                        </p>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-beige pt-3">
                      <div>
                        {req.convertedProperty?.publicationStatus ===
                          "published" && (
                          <Link
                            to={`/properties/${req.convertedProperty.slug}`}
                            className="text-xs font-semibold text-bronze underline"
                          >
                            View Published Listing (
                            {req.convertedProperty.propertyCode})
                          </Link>
                        )}
                      </div>
                      <Link
                        to={`/account/sell-requests/${req._id}`}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-charcoal px-4 py-2 text-xs font-semibold text-gold-light hover:bg-charcoal-light"
                      >
                        View Details <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
