import { useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ChevronLeft, ChevronRight, Expand, X } from "lucide-react";
import useModalBehavior from "../../hooks/useModalBehavior";
import { resolveMediaUrl } from "../../utils/constants";

export default function PropertyGallery({ images = [], title = "Property" }) {
  const shouldReduceMotion = useReducedMotion();
  const lightboxRef = useRef(null);
  const touchStartX = useRef(null);

  const validImages =
    images.length > 0
      ? [...images].sort((a, b) => {
          if (a.isCover !== b.isCover) return b.isCover ? 1 : -1;
          return (a.order ?? 0) - (b.order ?? 0);
        })
      : [{ url: "/images/placeholders/property-placeholder.webp", _id: "fallback" }];

  const [activeIndex, setActiveIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  useModalBehavior({
    isOpen: lightboxOpen,
    onClose: () => setLightboxOpen(false),
    containerRef: lightboxRef,
  });

  const current = validImages[activeIndex] || validImages[0];
  const prev = () =>
    setActiveIndex((i) => (i - 1 + validImages.length) % validImages.length);
  const next = () => setActiveIndex((i) => (i + 1) % validImages.length);

  const handleTouchStart = (e) => {
    touchStartX.current = e.touches?.[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e) => {
    if (touchStartX.current === null || validImages.length <= 1) return;
    const endX = e.changedTouches?.[0]?.clientX;
    if (typeof endX !== "number") return;
    const diff = touchStartX.current - endX;
    if (diff > 45) next();
    else if (diff < -45) prev();
    touchStartX.current = null;
  };

  return (
    <div>
      <div
        className="relative h-[240px] overflow-hidden rounded-2xl border border-beige bg-ivory sm:h-[360px] md:h-[460px]"
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        <AnimatePresence mode="wait">
          <motion.img
            key={current._id || activeIndex}
            src={resolveMediaUrl(current.url)}
            alt={current.label || `${title} view ${activeIndex + 1}`}
            initial={shouldReduceMotion ? false : { opacity: 0.35, scale: 1.01 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={shouldReduceMotion ? { opacity: 1 } : { opacity: 0.35 }}
            transition={{ duration: 0.3 }}
            onError={(e) => {
              e.currentTarget.src =
                "/images/placeholders/property-placeholder.webp";
            }}
            className="h-full w-full cursor-zoom-in object-cover"
            onClick={() => setLightboxOpen(true)}
          />
        </AnimatePresence>

        {(current.label || current.isRepresentative) && (
          <div className="pointer-events-none absolute left-3 top-3 flex flex-wrap items-center gap-2">
            {current.label && (
              <span className="rounded-lg bg-charcoal/80 px-3 py-1 text-xs font-medium text-ivory backdrop-blur-sm">
                {current.label}
              </span>
            )}
            {current.isRepresentative && (
              <span className="rounded-lg border border-gold/50 bg-ivory/95 px-2.5 py-1 text-[11px] font-semibold text-bronze shadow-sm">
                Representative Image
              </span>
            )}
          </div>
        )}

        {validImages.length > 1 && (
          <>
            <button
              type="button"
              onClick={prev}
              aria-label="Previous image"
              className="absolute left-2.5 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-charcoal/75 text-white backdrop-blur-sm transition hover:bg-charcoal sm:left-3 sm:h-10 sm:w-10"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={next}
              aria-label="Next image"
              className="absolute right-2.5 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-charcoal/75 text-white backdrop-blur-sm transition hover:bg-charcoal sm:right-3 sm:h-10 sm:w-10"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </>
        )}

        <button
          type="button"
          onClick={() => setLightboxOpen(true)}
          className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-lg bg-charcoal/80 px-3.5 py-1.5 text-xs font-medium text-ivory backdrop-blur-sm transition hover:bg-charcoal"
        >
          <Expand className="h-3.5 w-3.5 text-gold" /> Fullscreen ({activeIndex + 1}/
          {validImages.length})
        </button>
      </div>

      {current.caption && (
        <p className="mt-2 text-xs text-neutral-600">{current.caption}</p>
      )}

      {validImages.length > 1 && (
        <div className="mt-3 flex gap-2.5 overflow-x-auto pb-1">
          {validImages.map((img, idx) => (
            <button
              key={img._id || idx}
              type="button"
              onClick={() => setActiveIndex(idx)}
              className={`relative h-16 w-24 shrink-0 overflow-hidden rounded-lg border-2 transition ${
                idx === activeIndex
                  ? "border-gold shadow-sm"
                  : "border-transparent opacity-75 hover:opacity-100"
              }`}
              title={img.label || `View ${idx + 1}`}
            >
              <img
                src={resolveMediaUrl(img.url)}
                alt={img.label || `Thumbnail ${idx + 1}`}
                loading="lazy"
                className="h-full w-full object-cover"
              />
            </button>
          ))}
        </div>
      )}

      <AnimatePresence>
        {lightboxOpen && (
          <motion.div
            ref={lightboxRef}
            tabIndex={-1}
            role="dialog"
            aria-modal="true"
            aria-label={`${title} image viewer`}
            data-modal-content="true"
            initial={shouldReduceMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-black/92 p-4 focus:outline-none"
            onClick={() => setLightboxOpen(false)}
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
          >
            <div className="absolute inset-x-0 top-0 flex flex-wrap items-center justify-between gap-2 p-4 text-white sm:p-5">
              <div className="min-w-0 text-xs sm:text-sm">
                <span className="font-semibold">
                  {current.label || title}
                </span>
                <span className="ml-2 text-xs text-neutral-300">
                  ({activeIndex + 1} / {validImages.length})
                </span>
                {current.isRepresentative && (
                  <span className="ml-2 rounded border border-gold/50 bg-gold/20 px-2 py-0.5 text-[10px] font-semibold text-gold-light">
                    Representative Image
                  </span>
                )}
              </div>
              <button
                type="button"
                onClick={() => setLightboxOpen(false)}
                className="rounded-full bg-white/10 p-2 text-white hover:bg-white/20"
                aria-label="Close gallery"
              >
                <X className="h-6 w-6" />
              </button>
            </div>

            {validImages.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    prev();
                  }}
                  aria-label="Previous fullscreen image"
                  className="absolute left-4 top-1/2 -translate-y-1/2 rounded-full bg-white/10 p-3 text-white hover:bg-white/20"
                >
                  <ChevronLeft className="h-6 w-6" />
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    next();
                  }}
                  aria-label="Next fullscreen image"
                  className="absolute right-4 top-1/2 -translate-y-1/2 rounded-full bg-white/10 p-3 text-white hover:bg-white/20"
                >
                  <ChevronRight className="h-6 w-6" />
                </button>
              </>
            )}

            <img
              src={resolveMediaUrl(current.url)}
              alt={current.label || title}
              className="max-h-[82vh] max-w-[92vw] rounded-xl object-contain"
              onClick={(e) => e.stopPropagation()}
            />

            {current.caption && (
              <p className="mt-3 max-w-2xl text-center text-xs text-neutral-300">
                {current.caption}
              </p>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
