import { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import Button from "../../components/common/Button";
import { DirectContactStrip } from "../../components/common/ContactLinks";
import Pagination from "../../components/common/Pagination";
import PropertyFilters from "../../components/property/PropertyFilters";
import PropertyGrid from "../../components/property/PropertyGrid";
import PageHeroBanner from "../../components/website/PageHeroBanner";
import useAuth from "../../hooks/useAuth";
import useDebounce from "../../hooks/useDebounce";
import { getPublicCategories } from "../../services/categoryService";
import { getPublicProperties } from "../../services/propertyService";
import { getMyWishlist } from "../../services/wishlistService";

export default function Properties({
  fixedPurpose = "",
  pageTitle = "All Verified Properties",
  pageSubtitle = "Explore residential and commercial properties directly curated and verified by Coxora Estates.",
  heroBackground = "/images/backgrounds/bg-all-properties-skyline.webp",
  heroEyebrow = "Coxora Estates Portfolio",
}) {
  const [searchParams, setSearchParams] = useSearchParams();
  const { isAuthenticated, isAdmin } = useAuth();

  const [categories, setCategories] = useState([]);
  const [properties, setProperties] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [wishlistedIds, setWishlistedIds] = useState([]);
  const [loading, setLoading] = useState(true);

  const [filters, setFilters] = useState({
    search: searchParams.get("search") || "",
    location: searchParams.get("location") || "",
    purpose: fixedPurpose || searchParams.get("purpose") || "",
    category: searchParams.get("category") || "",
    minBudget: searchParams.get("minBudget") || "",
    maxBudget: searchParams.get("maxBudget") || "",
    bedrooms: searchParams.get("bedrooms") || "",
    minArea: searchParams.get("minArea") || "",
    furnishingStatus: searchParams.get("furnishingStatus") || "",
    availabilityStatus: searchParams.get("availabilityStatus") || "",
    sort: searchParams.get("sort") || "newest",
    amenities: [],
    isFeatured: searchParams.get("isFeatured") || "",
    isPremiumProject: searchParams.get("isPremiumProject") || "",
    page: Number(searchParams.get("page")) || 1,
  });

  const debouncedFilters = useDebounce(filters, 300);

  useEffect(() => {
    document.title = `${pageTitle} | Coxora Estates`;
    getPublicCategories().then(setCategories).catch(() => {});
  }, [pageTitle]);

  useEffect(() => {
    if (fixedPurpose) {
      setFilters((prev) => ({ ...prev, purpose: fixedPurpose, page: 1 }));
    }
  }, [fixedPurpose]);

  useEffect(() => {
    if (isAuthenticated && !isAdmin) {
      getMyWishlist()
        .then((items) => setWishlistedIds(items.map((i) => i.property?._id)))
        .catch(() => {});
    } else {
      setWishlistedIds([]);
    }
  }, [isAuthenticated, isAdmin]);

  const fetchList = useCallback(
    async (activeFilters) => {
      setLoading(true);
      try {
        const params = {};
        Object.entries(activeFilters).forEach(([k, v]) => {
          if (Array.isArray(v) && v.length > 0) {
            params[k] = v.join(",");
          } else if (v !== "" && v !== null && v !== undefined) {
            params[k] = v;
          }
        });
        if (fixedPurpose) params.purpose = fixedPurpose;

        const data = await getPublicProperties(params);
        setProperties(data.items || []);
        setPagination(data.pagination || null);
      } catch {
        setProperties([]);
      } finally {
        setLoading(false);
      }
    },
    [fixedPurpose]
  );

  useEffect(() => {
    fetchList(debouncedFilters);
  }, [debouncedFilters, fetchList]);

  const handleFiltersChange = (next) => {
    setFilters({ ...next, page: 1 });
  };

  const handleReset = () => {
    setSearchParams({});
    setFilters({
      search: "",
      location: "",
      purpose: fixedPurpose || "",
      category: "",
      minBudget: "",
      maxBudget: "",
      bedrooms: "",
      minArea: "",
      furnishingStatus: "",
      availabilityStatus: "",
      sort: "newest",
      amenities: [],
      isFeatured: "",
      isPremiumProject: "",
      page: 1,
    });
  };

  const handleWishlistToggle = (propertyId, saved) => {
    setWishlistedIds((prev) =>
      saved ? [...prev, propertyId] : prev.filter((id) => id !== propertyId)
    );
  };

  return (
    <div>
      <PageHeroBanner
        eyebrow={heroEyebrow}
        title={pageTitle}
        subtitle={pageSubtitle}
        backgroundImage={heroBackground}
      />

      <div className="cx-container py-10 sm:py-14">
        <PropertyFilters
          filters={filters}
          categories={categories}
          onChange={handleFiltersChange}
          onReset={handleReset}
          hidePurposeFilter={Boolean(fixedPurpose)}
        />

        <div className="mt-8">
          <PropertyGrid
            properties={properties}
            loading={loading}
            wishlistedIds={wishlistedIds}
            onWishlistToggle={handleWishlistToggle}
            emptyAction={
              <Button variant="outline" onClick={handleReset}>
                Reset All Filters
              </Button>
            }
          />
        </div>

        <Pagination
          pagination={pagination}
          onPageChange={(nextPage) =>
            setFilters((prev) => ({ ...prev, page: nextPage }))
          }
        />

        <DirectContactStrip className="mt-12" />
      </div>
    </div>
  );
}
