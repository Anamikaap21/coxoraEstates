import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import { resolveMediaUrl } from "../../utils/constants";
import { RevealSection } from "../common/MotionPrimitives";

const CATEGORY_FALLBACKS = {
  apartments: "/images/categories/cat-apartments.webp",
  flats: "/images/categories/cat-flats.webp",
  "builder-floors": "/images/categories/cat-builder-floors.webp",
  villas: "/images/categories/cat-villas.webp",
  "independent-houses": "/images/categories/cat-independent-houses.webp",
  "plots-and-land": "/images/categories/cat-plots-land.webp",
  "commercial-properties": "/images/categories/cat-commercial.webp",
};

export default function PropertyCategories({ categories = [] }) {
  if (!categories || categories.length === 0) return null;

  return (
    <section className="border-y border-beige bg-ivory py-16 sm:py-24">
      <div className="cx-container">
        <RevealSection className="mb-12 text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-bronze">
            Tailored Property Types
          </p>
          <h2 className="mt-2 font-heading text-3xl font-bold text-charcoal sm:text-4xl">
            Explore by Category
          </h2>
          <div className="mx-auto mt-3 h-0.5 w-16 bg-gold" />
        </RevealSection>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {categories.map((cat, idx) => {
            const bgImage = cat.image?.url
              ? resolveMediaUrl(cat.image.url)
              : CATEGORY_FALLBACKS[cat.slug] ||
                "/images/placeholders/property-placeholder.webp";

            return (
              <RevealSection
                key={cat._id}
                delay={Math.min(idx * 0.05, 0.3)}
                className={idx === 0 ? "sm:col-span-2 lg:col-span-2" : ""}
              >
                <Link
                  to={`/properties?category=${cat.slug}`}
                  className="group relative flex h-64 flex-col justify-end overflow-hidden rounded-2xl border border-beige bg-ivory p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-gold hover:shadow-luxury"
                >
                  <img
                    src={bgImage}
                    alt={cat.name}
                    loading="lazy"
                    onError={(e) => {
                      e.currentTarget.src =
                        "/images/placeholders/property-placeholder.webp";
                    }}
                    className="absolute inset-0 h-full w-full object-cover opacity-100 transition-transform duration-700 group-hover:scale-110"
                  />
                  <div
                    aria-hidden="true"
                    className="cx-bottom-ivory-scrim pointer-events-none absolute inset-0"
                  />

                  <div className="relative z-10">
                    <div className="mb-1.5 flex items-center justify-between">
                      <span className="inline-block rounded-full border border-gold/45 bg-white/95 px-3 py-0.5 text-[11px] font-semibold text-bronze shadow-sm">
                        {cat.propertyCount ?? 0}{" "}
                        {(cat.propertyCount ?? 0) === 1 ? "Listing" : "Listings"}
                      </span>
                      <span className="flex h-7 w-7 items-center justify-center rounded-full bg-gold text-charcoal shadow-sm transition-transform duration-300 group-hover:rotate-12">
                        <ArrowUpRight className="h-4 w-4" />
                      </span>
                    </div>

                    <h3 className="font-heading text-xl font-bold text-charcoal">
                      {cat.name}
                    </h3>
                    <div className="mt-1 h-0.5 w-10 bg-gold-dark transition-all duration-300 group-hover:w-16" />
                    <p className="mt-1.5 line-clamp-1 text-xs font-medium text-neutral-700">
                      {cat.description || `Explore Properties`}
                    </p>
                  </div>
                </Link>
              </RevealSection>
            );
          })}
        </div>
      </div>
    </section>
  );
}
