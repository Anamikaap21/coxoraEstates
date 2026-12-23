import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import AccountPageHeader from "../../components/account/AccountPageHeader";
import EmptyState from "../../components/common/EmptyState";
import Loader from "../../components/common/Loader";
import PropertyGrid from "../../components/property/PropertyGrid";
import { getMyWishlist } from "../../services/wishlistService";

export default function Wishlist() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    document.title = "Saved Wishlist | Coxora Estates";
    getMyWishlist()
      .then(setItems)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const properties = items.map((i) => i.property).filter(Boolean);
  const wishlistedIds = properties.map((p) => p._id);

  const handleToggle = (propertyId, saved) => {
    if (!saved) {
      setItems((prev) =>
        prev.filter((item) => item.property?._id !== propertyId)
      );
    }
  };

  return (
    <div>
      <AccountPageHeader
        title="Saved Properties"
        subtitle="Your shortlisted Coxora Estates residences and investment properties."
        breadcrumbLabel="Wishlist"
        action={
          <Link
            to="/properties"
            className="inline-block rounded-lg bg-gold px-4 py-2 text-xs font-semibold text-charcoal transition hover:bg-gold-dark hover:text-white"
          >
            Continue Browsing
          </Link>
        }
      />

      <div className="cx-container py-10">
        {loading ? (
          <Loader label="Loading your wishlist..." />
        ) : properties.length === 0 ? (
          <EmptyState
            title="Your wishlist is empty"
            description="Tap the heart icon on any property card to save it here for quick comparison."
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
          <PropertyGrid
            properties={properties}
            wishlistedIds={wishlistedIds}
            onWishlistToggle={handleToggle}
          />
        )}
      </div>
    </div>
  );
}
