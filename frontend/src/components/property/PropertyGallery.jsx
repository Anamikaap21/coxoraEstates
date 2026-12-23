import { useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ChevronLeft, ChevronRight, Expand, X } from "lucide-react";
import useModalBehavior from "../../hooks/useModalBehavior";
import { resolveMediaUrl } from "../../utils/constants";

export default function PropertyGallery({ images = [], title = "Property" }) {
  const shouldReduceMotion = useReducedMotion();
  const lightboxRef = useRef(null);
  const validImages =
    images.length > 0
      ? [...images].sort((a, b) => (b.isCover ? 1 : 0) - (a.isCover ? 1 : 0))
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

  return (
    <div>
      <div className="relative h-[320px] overflow-hidden rounded-2xl border border-beige bg-charcoal sm:h-[480px]">
        <AnimatePresence mode="wait">
          <motion.img
            key={current._id || activeIndex}
            src={resolveMediaUrl(current.url)}
            alt={`${title} view ${activeIndex + 1}`}
            initial={shouldReduceMotion ? false : { opacity: 0.35, scale: 1.02 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={shouldReduceMotion ? { opacity: 1 } : { opacity: 0.35 }}
            transition={{ duration: 0.35 }}
            onError={(e) => {
              e.currentTarget.src =
                "/images/placeholders/property-placeholder.webp";
            }}
            className="h-full w-full object-cover"
          />
        </AnimatePresence>

        {validImages.length > 1 && (
          <>
            <button
              type="button"
              onClick={prev}
              aria-label="Previous image"
              className="absolute left-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-charcoal/75 text-white backdrop-blur-sm transition hover:bg-charcoal"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={next}
              aria-label="Next image"
              className="absolute right-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-charcoal/75 text-white backdrop-blur-sm transition hover:bg-charcoal"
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
                  : "border-transparent opacity-70 hover:opacity-100"
              }`}
            >
              <img
                src={resolveMediaUrl(img.url)}
                alt={`Thumbnail ${idx + 1}`}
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
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/92 p-4 focus:outline-none"
            onClick={() => setLightboxOpen(false)}
          >
            <button
              type="button"
              onClick={() => setLightboxOpen(false)}
              className="absolute right-5 top-5 rounded-full bg-white/10 p-2 text-white hover:bg-white/20"
              aria-label="Close gallery"
            >
              <X className="h-6 w-6" />
            </button>

            {validImages.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    prev();
                  }}
                  aria-label="Previous fullscreen image"
                  className="absolute left-5 top-1/2 -translate-y-1/2 rounded-full bg-white/10 p-3 text-white hover:bg-white/20"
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
                  className="absolute right-5 top-1/2 -translate-y-1/2 rounded-full bg-white/10 p-3 text-white hover:bg-white/20"
                >
                  <ChevronRight className="h-6 w-6" />
                </button>
              </>
            )}

            <img
              src={resolveMediaUrl(current.url)}
              alt={title}
              className="max-h-[85vh] max-w-[90vw] rounded-xl object-contain"
              onClick={(e) => e.stopPropagation()}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
