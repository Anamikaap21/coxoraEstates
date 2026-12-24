import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, CalendarCheck, Sparkles } from "lucide-react";
import { CallUsLink, WhatsAppContactLink } from "../../components/common/ContactLinks";
import { AnimatedCounter, RevealSection } from "../../components/common/MotionPrimitives";
import EnquiryForm from "../../components/forms/EnquiryForm";
import PropertyGrid from "../../components/property/PropertyGrid";
import FeaturedProperties from "../../components/website/FeaturedProperties";
import HeroSection from "../../components/website/HeroSection";
import HowItWorks from "../../components/website/HowItWorks";
import LatestProperties from "../../components/website/LatestProperties";
import PropertyCategories from "../../components/website/PropertyCategories";
import Testimonials from "../../components/website/Testimonials";
import WhyChooseUs from "../../components/website/WhyChooseUs";
import useAuth from "../../hooks/useAuth";
import { getPublicCategories } from "../../services/categoryService";
import { getPublicBanners, getPublicTestimonials } from "../../services/contentService";
import { getPublicStats } from "../../services/dashboardService";
import {
  getFeaturedProperties,
  getLatestProperties,
  getPublicProperties,
} from "../../services/propertyService";
import { getMyWishlist } from "../../services/wishlistService";

export default function Home() {
  const { isAuthenticated, isAdmin } = useAuth();
  const [categories, setCategories] = useState([]);
  const [banners, setBanners] = useState([]);
  const [testimonials, setTestimonials] = useState([]);
  const [featured, setFeatured] = useState([]);
  const [latest, setLatest] = useState([]);
  const [premiumProjects, setPremiumProjects] = useState([]);
  const [stats, setStats] = useState(null);
  const [wishlistedIds, setWishlistedIds] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    document.title = "Coxora Estates | Exceptional Properties. Extraordinary Living.";

    Promise.allSettled([
      getPublicCategories(),
      getPublicBanners(),
      getPublicTestimonials(),
      getFeaturedProperties(6),
      getLatestProperties(6),
      getPublicProperties({ isPremiumProject: true, limit: 3 }),
      getPublicStats(),
    ]).then(([catsRes, banRes, testRes, featRes, latRes, premRes, statsRes]) => {
      if (catsRes.status === "fulfilled") setCategories(catsRes.value || []);
      if (banRes.status === "fulfilled") setBanners(banRes.value || []);
      if (testRes.status === "fulfilled") setTestimonials(testRes.value || []);
      if (featRes.status === "fulfilled") setFeatured(featRes.value || []);
      if (latRes.status === "fulfilled") setLatest(latRes.value || []);
      if (premRes.status === "fulfilled") {
        setPremiumProjects(premRes.value?.items || []);
      }
      if (statsRes.status === "fulfilled") setStats(statsRes.value);
      setLoading(false);
    });
  }, []);

  useEffect(() => {
    if (isAuthenticated && !isAdmin) {
      getMyWishlist()
        .then((items) => setWishlistedIds(items.map((i) => i.property?._id)))
        .catch(() => {});
    } else {
      setWishlistedIds([]);
    }
  }, [isAuthenticated, isAdmin]);

  const handleWishlistToggle = (propertyId, saved) => {
    setWishlistedIds((prev) =>
      saved ? [...prev, propertyId] : prev.filter((id) => id !== propertyId)
    );
  };

  return (
    <div>
      {stats?.presentationMode && (
        <div className="border-b border-gold/40 bg-charcoal px-4 py-1.5 text-center text-[11px] font-medium tracking-wider text-gold-light">
          <Sparkles className="mr-1.5 inline h-3.5 w-3.5 text-gold" />
          Demo / Presentation Mode — Displaying synthetic demonstration listings and illustrative architectural photography
        </div>
      )}

      {/* 1 & 2. Cinematic Hero Slider + Interactive Property Search */}
      <HeroSection categories={categories} banners={banners} />

      {/* 3. Featured Luxury Properties */}
      <FeaturedProperties
        properties={featured}
        loading={loading}
        wishlistedIds={wishlistedIds}
        onWishlistToggle={handleWishlistToggle}
      />

      {/* 4. Explore by Property Category */}
      <PropertyCategories categories={categories} />

      {/* 5. Latest Property Listings */}
      <LatestProperties
        properties={latest}
        loading={loading}
        wishlistedIds={wishlistedIds}
        onWishlistToggle={handleWishlistToggle}
      />

      {/* 6. Full-Width Luxury Lifestyle Showcase */}
      <section className="relative overflow-hidden border-y border-beige bg-ivory py-24">
        <img
          src="/images/backgrounds/bg-lifestyle-showcase.webp"
          alt="Luxury residential lifestyle terrace"
          loading="lazy"
          className="absolute inset-0 h-full w-full object-cover opacity-100"
        />
        <div
          aria-hidden="true"
          className="cx-hero-scrim pointer-events-none absolute inset-0"
        />

        <div className="cx-container relative z-10">
          <RevealSection className="max-w-xl">
            <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.24em] text-bronze">
              <span className="h-px w-6 bg-gold-dark" /> Architectural Living
            </span>
            <h2 className="mt-3 font-heading text-3xl font-bold leading-tight text-charcoal sm:text-5xl">
              Residences Designed Around Light, Space, and Discretion
            </h2>
            <p className="mt-4 text-sm font-medium leading-relaxed text-neutral-800 sm:text-base">
              Every property curated by Coxora Estates undergoes direct evaluation, transparent documentation, and personal walkthrough coordination—ensuring clarity at every step.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link
                to="/buy"
                className="rounded-lg bg-gold px-6 py-3 text-sm font-semibold text-charcoal shadow-gold transition hover:bg-gold-dark hover:text-white"
              >
                Explore Sale Portfolio
              </Link>
              <Link
                to="/rent"
                className="rounded-lg border border-charcoal/20 bg-white/95 px-6 py-3 text-sm font-semibold text-charcoal transition hover:border-gold hover:bg-white"
              >
                Browse Luxury Rentals
              </Link>
            </div>
          </RevealSection>
        </div>
      </section>

      {/* 7. Premium Residential Projects */}
      {premiumProjects.length > 0 && (
        <section className="bg-ivory py-16 sm:py-24">
          <div className="cx-container">
            <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.24em] text-bronze">
                  Signature Developments
                </p>
                <h2 className="mt-2 font-heading text-3xl font-bold text-charcoal sm:text-4xl">
                  Premium Residential & Commercial Projects
                </h2>
              </div>
              <Link
                to="/properties?isPremiumProject=true"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-bronze hover:text-gold-dark"
              >
                Explore All Projects <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
            <PropertyGrid
              properties={premiumProjects}
              wishlistedIds={wishlistedIds}
              onWishlistToggle={handleWishlistToggle}
            />
          </div>
        </section>
      )}

      {/* 8. Why Choose Coxora Estates */}
      <WhyChooseUs />

      {/* 9. How It Works */}
      <HowItWorks />

      {/* 10. Real Database Locations (only shown when published properties have confirmed cities) */}
      {(() => {
        const realCities = Array.from(
          new Set(
            [...featured, ...latest]
              .map((p) => (p.city || "").trim())
              .filter(Boolean)
          )
        );
        if (realCities.length === 0) return null;
        return (
          <section className="border-t border-beige bg-white py-16 sm:py-20">
            <div className="cx-container">
              <RevealSection className="mb-8 text-center">
                <p className="text-xs font-semibold uppercase tracking-[0.24em] text-bronze">
                  Active Locations
                </p>
                <h2 className="mt-2 font-heading text-3xl font-bold text-charcoal sm:text-4xl">
                  Explore by Location
                </h2>
                <div className="mx-auto mt-3 h-0.5 w-16 bg-gold" />
              </RevealSection>
              <div className="flex flex-wrap justify-center gap-3">
                {realCities.map((city) => (
                  <Link
                    key={city}
                    to={`/properties?location=${encodeURIComponent(city)}`}
                    className="rounded-full border border-beige bg-ivory px-5 py-2.5 text-sm font-semibold text-charcoal transition hover:border-gold hover:bg-gold/20"
                  >
                    {city}
                  </Link>
                ))}
              </div>
            </div>
          </section>
        );
      })()}

      {/* 11. Property Statistics (Actual DB Counts + Animated Counters) */}
      {stats && (
        <section className="border-y border-gold/30 bg-charcoal py-14 text-ivory">
          <div className="cx-container grid grid-cols-2 gap-8 text-center lg:grid-cols-5">
            <div>
              <p className="font-heading text-3xl font-bold text-gold sm:text-4xl">
                <AnimatedCounter value={stats.publishedListings} />
              </p>
              <p className="mt-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-neutral-300">
                Properties Listed
              </p>
            </div>
            <div>
              <p className="font-heading text-3xl font-bold text-gold sm:text-4xl">
                <AnimatedCounter value={stats.availableProperties} />
              </p>
              <p className="mt-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-neutral-300">
                Available Properties
              </p>
            </div>
            <div>
              <p className="font-heading text-3xl font-bold text-gold sm:text-4xl">
                <AnimatedCounter value={stats.categoriesCount} />
              </p>
              <p className="mt-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-neutral-300">
                Property Categories
              </p>
            </div>
            <div>
              <p className="font-heading text-3xl font-bold text-gold sm:text-4xl">
                <AnimatedCounter value={stats.bookingRequests} />
              </p>
              <p className="mt-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-neutral-300">
                Booking Requests
              </p>
            </div>
            <div className="col-span-2 lg:col-span-1">
              <p className="font-heading text-3xl font-bold text-gold sm:text-4xl">
                <AnimatedCounter value={stats.siteVisitsScheduled} />
              </p>
              <p className="mt-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-neutral-300">
                Site Visits Scheduled
              </p>
            </div>
          </div>
        </section>
      )}

      {/* 12. Sample Testimonials */}
      <Testimonials testimonials={testimonials} />

      {/* 13. Full-Width Schedule a Site Visit CTA */}
      <section className="relative overflow-hidden border-t border-beige bg-ivory py-20">
        <img
          src="/images/backgrounds/bg-site-visit-cta.webp"
          alt="Private luxury residence walkthrough"
          loading="lazy"
          className="absolute inset-0 h-full w-full object-cover opacity-100"
        />
        <div
          aria-hidden="true"
          className="cx-hero-scrim pointer-events-none absolute inset-0"
        />

        <div className="cx-container relative z-10 flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.24em] text-bronze">
              <CalendarCheck className="h-4 w-4 text-gold-dark" /> Private Guided Walkthroughs
            </span>
            <h2 className="mt-2 font-heading text-3xl font-bold text-charcoal sm:text-4xl">
              Experience Any Residence in Person Before You Decide
            </h2>
            <p className="mt-2 text-sm font-medium text-neutral-800">
              Select any listing from our portfolio to book a dedicated site visit with a Coxora Estates advisor.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              to="/properties"
              className="rounded-lg bg-gold px-6 py-3 text-sm font-semibold text-charcoal shadow-gold transition hover:bg-gold-dark hover:text-white"
            >
              Choose Property to Visit
            </Link>
            <Link
              to="/sell"
              className="rounded-lg border border-charcoal/20 bg-white/95 px-6 py-3 text-sm font-semibold text-charcoal shadow-sm transition hover:border-gold hover:bg-white"
            >
              Sell Your Property
            </Link>
          </div>
        </div>
      </section>

      {/* 14. Contact and Enquiry Section */}
      <section className="border-t border-beige bg-ivory py-16 sm:py-24">
        <div className="cx-container grid gap-10 lg:grid-cols-12">
          <RevealSection className="lg:col-span-5">
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-bronze">
              Speak With Us Directly
            </p>
            <h2 className="mt-2 font-heading text-3xl font-bold text-charcoal sm:text-4xl">
              Begin Your Real Estate Journey With Coxora Estates
            </h2>
            <div className="mt-3 h-0.5 w-16 bg-gold" />
            <p className="mt-4 text-sm leading-relaxed text-neutral-600">
              Whether you are acquiring a flagship residence, leasing commercial space, or requesting a valuation to sell your property directly through our team, share your requirements below.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                to="/buy"
                className="rounded-lg bg-charcoal px-5 py-2.5 text-sm font-semibold text-gold-light hover:bg-charcoal-light"
              >
                Explore Properties to Buy
              </Link>
              <Link
                to="/sell"
                className="rounded-lg border border-gold px-5 py-2.5 text-sm font-semibold text-bronze hover:bg-gold/15"
              >
                Sell Your Property
              </Link>
            </div>
            <div className="mt-6 flex flex-wrap items-center gap-4 border-t border-beige pt-5 text-sm font-semibold">
              <WhatsAppContactLink
                iconClassName="h-5 w-5 text-[#25D366]"
                className="text-charcoal hover:text-[#1EBE5D]"
              />
              <CallUsLink
                label="Call Us"
                iconClassName="h-4 w-4 text-gold-dark"
                className="rounded-lg border border-gold/60 bg-white px-3.5 py-1.5 text-xs text-charcoal hover:bg-gold/15"
              />
            </div>
          </RevealSection>

          <RevealSection
            delay={0.1}
            className="rounded-2xl border border-beige bg-white p-6 shadow-luxury lg:col-span-7"
          >
            <EnquiryForm />
          </RevealSection>
        </div>
      </section>
    </div>
  );
}
