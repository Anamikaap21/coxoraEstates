import EmptyState from "../common/EmptyState";
import { PropertyCardSkeleton } from "../common/Skeleton";
import PropertyCard from "./PropertyCard";

export default function PropertyGrid({
  properties = [],
  loading = false,
  wishlistedIds = [],
  onWishlistToggle,
  emptyTitle = "No properties match your criteria",
  emptyDescription = "Try clearing some filters or exploring all available properties.",
  emptyAction = null,
}) {
  if (loading) {
    return (
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, idx) => (
          <PropertyCardSkeleton key={idx} />
        ))}
      </div>
    );
  }

  if (!properties || properties.length === 0) {
    return (
      <EmptyState
        title={emptyTitle}
        description={emptyDescription}
        action={emptyAction}
      />
    );
  }

  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {properties.map((property) => (
        <PropertyCard
          key={property._id}
          property={property}
          wishlistedIds={wishlistedIds}
          onWishlistToggle={onWishlistToggle}
        />
      ))}
    </div>
  );
}
