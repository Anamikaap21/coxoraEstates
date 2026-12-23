import { RotateCcw, SlidersHorizontal } from "lucide-react";
import {
  AVAILABILITY_STATUSES,
  COMMON_AMENITIES,
  FURNISHING_OPTIONS,
} from "../../utils/constants";
import Button from "../common/Button";

export default function PropertyFilters({
  filters,
  categories = [],
  onChange,
  onReset,
  hidePurposeFilter = false,
}) {
  const handleField = (field, value) => {
    if (["minBudget", "maxBudget", "minArea"].includes(field) && value !== "") {
      const num = Number(value);
      if (Number.isNaN(num) || num < 0) return;
    }
    onChange({ ...filters, [field]: value });
  };

  const budgetRangeInvalid =
    filters.minBudget !== "" &&
    filters.maxBudget !== "" &&
    Number(filters.minBudget) > Number(filters.maxBudget);

  const toggleAmenity = (amenity) => {
    const current = Array.isArray(filters.amenities) ? filters.amenities : [];
    const exists = current.includes(amenity);
    const next = exists
      ? current.filter((a) => a !== amenity)
      : [...current, amenity];
    onChange({ ...filters, amenities: next });
  };

  return (
    <div className="rounded-2xl border border-beige bg-white p-5 shadow-sm">
      <div className="mb-4 flex items-center justify-between border-b border-beige pb-3">
        <div className="flex items-center gap-2">
          <SlidersHorizontal className="h-4 w-4 text-gold-dark" />
          <h3 className="font-heading text-base font-semibold text-charcoal">
            Refine Search
          </h3>
        </div>
        <Button variant="ghost" size="sm" onClick={onReset}>
          <RotateCcw className="h-3.5 w-3.5" />
          Clear All
        </Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <label className="cx-label">Keyword</label>
          <input
            type="text"
            value={filters.search || ""}
            onChange={(e) => handleField("search", e.target.value)}
            placeholder="Project, title, ID..."
            className="cx-input"
          />
        </div>

        <div>
          <label className="cx-label">Location</label>
          <input
            type="text"
            value={filters.location || ""}
            onChange={(e) => handleField("location", e.target.value)}
            placeholder="City, locality, sector"
            className="cx-input"
          />
        </div>

        {!hidePurposeFilter && (
          <div>
            <label className="cx-label">Purpose</label>
            <select
              value={filters.purpose || ""}
              onChange={(e) => handleField("purpose", e.target.value)}
              className="cx-input"
            >
              <option value="">Buy & Rent</option>
              <option value="sale">Buy / Sale</option>
              <option value="rent">Rent / Lease</option>
            </select>
          </div>
        )}

        <div>
          <label className="cx-label">Category</label>
          <select
            value={filters.category || ""}
            onChange={(e) => handleField("category", e.target.value)}
            className="cx-input"
          >
            <option value="">All Categories</option>
            {categories.map((cat) => (
              <option key={cat._id} value={cat.slug}>
                {cat.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="cx-label">Min Budget (₹)</label>
          <input
            type="number"
            min="0"
            value={filters.minBudget || ""}
            onChange={(e) => handleField("minBudget", e.target.value)}
            placeholder="e.g. 5000000"
            className="cx-input"
          />
        </div>

        <div>
          <label className="cx-label">Max Budget (₹)</label>
          <input
            type="number"
            min="0"
            aria-invalid={budgetRangeInvalid ? "true" : "false"}
            value={filters.maxBudget || ""}
            onChange={(e) => handleField("maxBudget", e.target.value)}
            placeholder="e.g. 50000000"
            className={`cx-input ${
              budgetRangeInvalid ? "border-red-500 focus:border-red-500" : ""
            }`}
          />
          {budgetRangeInvalid && (
            <p role="alert" className="mt-1 text-xs text-red-600">
              Max budget should be greater than or equal to Min budget.
            </p>
          )}
        </div>

        <div>
          <label className="cx-label">Bedrooms (BHK)</label>
          <select
            value={filters.bedrooms || ""}
            onChange={(e) => handleField("bedrooms", e.target.value)}
            className="cx-input"
          >
            <option value="">Any</option>
            <option value="1">1 BHK</option>
            <option value="2">2 BHK</option>
            <option value="3">3 BHK</option>
            <option value="4">4+ BHK</option>
          </select>
        </div>

        <div>
          <label className="cx-label">Min Area (sq.ft)</label>
          <input
            type="number"
            min="0"
            value={filters.minArea || ""}
            onChange={(e) => handleField("minArea", e.target.value)}
            placeholder="e.g. 1200"
            className="cx-input"
          />
        </div>

        <div>
          <label className="cx-label">Furnishing</label>
          <select
            value={filters.furnishingStatus || ""}
            onChange={(e) => handleField("furnishingStatus", e.target.value)}
            className="cx-input"
          >
            <option value="">Any</option>
            {FURNISHING_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="cx-label">Availability</label>
          <select
            value={filters.availabilityStatus || ""}
            onChange={(e) => handleField("availabilityStatus", e.target.value)}
            className="cx-input"
          >
            <option value="">All Statuses</option>
            {AVAILABILITY_STATUSES.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="cx-label">Sort By</label>
          <select
            value={filters.sort || "newest"}
            onChange={(e) => handleField("sort", e.target.value)}
            className="cx-input"
          >
            <option value="newest">Newest First</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
          </select>
        </div>
      </div>

      <div className="mt-4 border-t border-beige/70 pt-3">
        <p className="cx-label mb-2">Amenities</p>
        <div className="flex flex-wrap gap-2">
          {COMMON_AMENITIES.slice(0, 10).map((amenity) => {
            const active = (filters.amenities || []).includes(amenity);
            return (
              <button
                key={amenity}
                type="button"
                onClick={() => toggleAmenity(amenity)}
                className={`rounded-full border px-3 py-1 text-xs font-medium transition ${
                  active
                    ? "border-gold bg-gold/20 text-charcoal"
                    : "border-beige bg-ivory text-neutral-600 hover:border-gold"
                }`}
              >
                {amenity}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
