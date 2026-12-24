import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  ShieldCheck,
} from "lucide-react";
import { useSettings } from "../../context/SettingsContext";
import { resolveMediaUrl } from "../../utils/constants";
import PropertySearch from "../property/PropertySearch";

const DEFAULT_HERO_SLIDES = [
  {
    title: "Exceptional Properties. Extraordinary Living.",
    subtitle:
      "Discover a world of premium homes, exclusive residences, and exceptional real estate opportunities with Coxora Estates.",
    imageUrl: "/images/hero/hero-luxury-villa.webp",
    tag: "Luxury Villas & Private Estates",
  },
  {
    title: "Architectural Residences Crafted for Legacy",
    subtitle:
      "Directly curated apartments, builder floors, and sky residences across Gurugram, Noida, and New Delhi.",
    imageUrl: "/images/hero/hero-skyline-apartments.webp",
    tag: "Signature High-Rise Living",
  },
  {
    title: "Elevated Penthouse Terraces & City Horizons",
    subtitle:
      "Experience panoramic views, verified titles, and direct company-led closing with zero broker intermediaries.",
    imageUrl: "/images/hero/hero-penthouse-terrace.webp",
    tag: "Exclusive Penthouses",
  },
  {
    title: "Modern Architecture. Transparent Ownership.",
    subtitle:
      "Every property is inspected, documented, and guided personally by Coxora Estates specialists.",
    imageUrl: "/images/hero/hero-architectural-residence.webp",
    tag: "Curated Contemporary Homes",
  },
  {
    title: "Landscaped Communities & Commercial Landmarks",
    subtitle:
      "Explore gated plotted developments, family residences, and Grade-A workspaces ready for acquisition or lease.",
    imageUrl: "/images/hero/hero-landscaped-community.webp",
    tag: "Master-Planned Communities",
  },
];

export default function HeroSection({ categories = [], banners = [] }) {
  const { settings } = useSettings();
  const shouldReduceMotion = useReducedMotion();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  const slides =
    banners && banners.length > 0
      ? banners.map((b, i) => ({
          title: b.title || DEFAULT_HERO_SLIDES[i % DEFAULT_HERO_SLIDES.length].title,
          subtitle:
            b.subtitle ||
            DEFAULT_HERO_SLIDES[i % DEFAULT_HERO_SLIDES.length].subtitle,
          imageUrl: resolveMediaUrl(b.image?.url),
          tag: DEFAULT_HERO_SLIDES[i % DEFAULT_HERO_SLIDES.length].tag,
        }))
      : DEFAULT_HERO_SLIDES;

  useEffect(() => {
    if (paused || shouldReduceMotion || slides.length <= 1) return;
    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % slides.length);
    }, 6500);
    return () => clearInterval(timer);
  }, [paused, shouldReduceMotion, slides.length]);

  const activeSlide = slides[currentIndex] || slides[0];
  const displayTitle =
    currentIndex === 0 && settings.websiteContent?.heroHeading
      ? settings.websiteContent.heroHeading
      : activeSlide.title;
  const displaySubtitle =
    currentIndex === 0 && settings.websiteContent?.heroSubheading
      ? settings.websiteContent.heroSubheading
      : activeSlide.subtitle;

  const goPrev = () =>
    setCurrentIndex((prev) => (prev - 1 + slides.length) % slides.length);
  const goNext = () => setCurrentIndex((prev) => (prev + 1) % slides.length);

  return (
    <section className="relative flex min-h-[72vh] flex-col justify-end overflow-hidden bg-ivory pb-10 pt-14 text-charcoal sm:min-h-[82vh] sm:pb-16 sm:pt-24">
      <AnimatePresence mode="sync">
        <motion.div
          key={activeSlide.imageUrl + currentIndex}
          initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={shouldReduceMotion ? { opacity: 1 } : { opacity: 0 }}
          transition={{ duration: 1.0, ease: "easeInOut" }}
          className="absolute inset-0"
        >
          <img
            src={activeSlide.imageUrl}
            alt={displayTitle}
            loading={currentIndex === 0 ? "eager" : "lazy"}
            className={`h-full w-full object-cover opacity-100 ${
              !paused && !shouldReduceMotion ? "cx-kenburns-active" : ""
            }`}
          />
        </motion.div>
      </AnimatePresence>

      <div
        aria-hidden="true"
        className="cx-hero-scrim pointer-events-none absolute inset-0"
      />

      <div className="cx-container relative z-10 flex flex-1 flex-col justify-between gap-10">
        <div className="my-auto max-w-2xl">
          <motion.div
            key={`pill-${currentIndex}`}
            initial={shouldReduceMotion ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="inline-flex items-center gap-2 rounded-full border border-gold/50 bg-white/90 px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.22em] text-bronze shadow-sm"
          >
            <ShieldCheck className="h-3.5 w-3.5 text-gold-dark" />
            <span>{activeSlide.tag}</span>
          </motion.div>

          <motion.h1
            key={`h1-${currentIndex}`}
            initial={shouldReduceMotion ? false : { opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.08 }}
            className="mt-5 font-heading text-[1.75rem] font-bold leading-[1.14] text-charcoal sm:text-5xl lg:text-6xl"
          >
            {displayTitle}
          </motion.h1>

          <div className="mt-4 h-0.5 w-20 bg-gradient-to-r from-gold-dark to-transparent" />

          <motion.p
            key={`p-${currentIndex}`}
            initial={shouldReduceMotion ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.16 }}
            className="mt-4 max-w-xl text-sm font-medium leading-relaxed text-neutral-800 sm:text-lg"
          >
            {displaySubtitle}
          </motion.p>

          <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.24 }}
            className="mt-7 flex flex-wrap items-center gap-3.5"
          >
            <Link
              to="/properties"
              className="inline-flex items-center gap-2 rounded-lg bg-gold px-6 py-3 text-sm font-semibold text-charcoal shadow-gold transition hover:bg-gold-dark hover:text-white"
            >
              Explore Properties <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              to="/buy"
              className="inline-flex items-center gap-2 rounded-lg border border-charcoal/20 bg-white/95 px-6 py-3 text-sm font-semibold text-charcoal shadow-sm transition hover:border-gold hover:bg-white"
            >
              Find Your Dream Home
            </Link>
          </motion.div>
        </div>

        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 rounded-full border border-gold/30 bg-white/90 px-3 py-1.5 shadow-sm">
              {slides.map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setCurrentIndex(idx)}
                  aria-label={`View slide ${idx + 1}`}
                  className={`h-2 rounded-full transition-all duration-300 ${
                    idx === currentIndex
                      ? "w-8 bg-gold-dark"
                      : "w-2.5 bg-charcoal/25 hover:bg-charcoal/50"
                  }`}
                />
              ))}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setPaused((p) => !p)}
                aria-label={paused ? "Play slideshow" : "Pause slideshow"}
                className="flex h-9 w-9 items-center justify-center rounded-full border border-gold/35 bg-white/95 text-charcoal shadow-sm transition hover:border-gold hover:text-bronze"
              >
                {paused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
              </button>
              <button
                type="button"
                onClick={goPrev}
                aria-label="Previous hero slide"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-gold/35 bg-white/95 text-charcoal shadow-sm transition hover:border-gold hover:text-bronze"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={goNext}
                aria-label="Next hero slide"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-gold/35 bg-white/95 text-charcoal shadow-sm transition hover:border-gold hover:text-bronze"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          <PropertySearch categories={categories} />
        </div>
      </div>
    </section>
  );
}
