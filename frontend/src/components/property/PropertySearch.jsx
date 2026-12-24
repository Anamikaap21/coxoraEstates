import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { MapPin, Search } from "lucide-react";

export default function PropertySearch({ categories = [] }) {
  const navigate = useNavigate();
  const [purpose, setPurpose] = useState("sale");
  const [search, setSearch] = useState("");
  const [location, setLocation] = useState("");
  const [category, setCategory] = useState("");
  const [maxBudget, setMaxBudget] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    if (purpose === "sell") {
      navigate("/sell");
      return;
    }

    const params = new URLSearchParams();
    if (search.trim()) params.set("search", search.trim());
    if (location.trim()) params.set("location", location.trim());
    if (category) params.set("category", category);
    if (maxBudget) params.set("maxBudget", maxBudget);

    const targetPath = purpose === "rent" ? "/rent" : "/buy";
    navigate(`${targetPath}?${params.toString()}`);
  };

  return (
    <div className="rounded-2xl border border-gold/30 bg-white/95 p-4 shadow-luxury backdrop-blur-md sm:p-6">
      <div className="mb-4 flex flex-wrap gap-2">
        {[
          { key: "sale", label: "Buy Property" },
          { key: "rent", label: "Rent Property" },
          { key: "sell", label: "Sell With Coxora" },
        ].map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setPurpose(tab.key)}
            className={`rounded-lg px-4 py-2 text-xs font-semibold uppercase tracking-wider transition ${
              purpose === tab.key
                ? "bg-charcoal text-gold-light"
                : "bg-ivory text-charcoal hover:bg-beige"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {purpose === "sell" ? (
        <div className="flex flex-col items-start justify-between gap-4 rounded-xl bg-ivory p-4 sm:flex-row sm:items-center">
          <div>
            <p className="font-heading text-lg font-semibold text-charcoal">
              List Your Property Directly With Coxora Estates
            </p>
            <p className="text-xs text-neutral-600">
              Submit your property details and ownership documents for direct valuation and verified publication.
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate("/sell")}
            className="shrink-0 rounded-lg bg-gold px-5 py-2.5 text-sm font-semibold text-charcoal hover:bg-gold-muted"
          >
            Start Selling Request
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="grid gap-3 sm:grid-cols-2 lg:grid-cols-12">
          <div className="relative sm:col-span-2 lg:col-span-4">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gold-dark" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search title, project, or keyword"
              className="cx-input pl-9"
            />
          </div>

          <div className="relative lg:col-span-3">
            <MapPin className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gold-dark" />
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="City or locality"
              className="cx-input pl-9"
            />
          </div>

          <div className="lg:col-span-2">
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="cx-input"
              aria-label="Property category"
            >
              <option value="">All Categories</option>
              {categories.map((cat) => (
                <option key={cat._id} value={cat.slug}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>

          <div className="lg:col-span-2">
            <input
              type="number"
              min="0"
              value={maxBudget}
              onChange={(e) => setMaxBudget(e.target.value)}
              placeholder="Max Budget (₹)"
              className="cx-input"
              aria-label="Maximum budget"
            />
          </div>

          <div className="sm:col-span-2 lg:col-span-1">
            <button
              type="submit"
              className="flex h-full min-h-[42px] w-full items-center justify-center rounded-lg bg-gold px-4 py-2.5 text-sm font-semibold text-charcoal transition hover:bg-gold-muted"
            >
              Find
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
