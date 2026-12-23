import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import PropertyGrid from "../property/PropertyGrid";

export default function LatestProperties({
  properties = [],
  loading = false,
  wishlistedIds = [],
  onWishlistToggle,
}) {
  return (
    <section className="bg-white py-16 sm:py-20">
      <div className="cx-container">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-bronze">
              Recently Verified
            </p>
            <h2 className="mt-2 font-heading text-3xl font-bold text-charcoal sm:text-4xl">
              Latest Additions
            </h2>
          </div>
          <Link
            to="/properties"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-bronze hover:text-gold-dark"
          >
            Browse All Properties <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <PropertyGrid
          properties={properties}
          loading={loading}
          wishlistedIds={wishlistedIds}
          onWishlistToggle={onWishlistToggle}
          emptyTitle="No published properties yet"
          emptyDescription="New properties published by Coxora Estates will appear here automatically."
        />
      </div>
    </section>
  );
}
