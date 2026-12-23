import { useState } from "react";
import { ChevronLeft, ChevronRight, Quote, Star } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { RevealSection } from "../common/MotionPrimitives";

export default function Testimonials({ testimonials = [] }) {
  const [page, setPage] = useState(0);
  const shouldReduceMotion = useReducedMotion();

  if (!testimonials || testimonials.length === 0) return null;

  const perPage = 3;
  const totalPages = Math.ceil(testimonials.length / perPage);
  const visible = testimonials.slice(page * perPage, page * perPage + perPage);
  const hasDemoItems = testimonials.some(
    (t) => t.isDemo || String(t.clientTitle || "").toLowerCase().includes("demo")
  );

  return (
    <section className="bg-white py-16 sm:py-24">
      <div className="cx-container">
        <RevealSection className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-bronze">
            Client Perspectives
          </p>
          <h2 className="mt-2 font-heading text-3xl font-bold text-charcoal sm:text-4xl">
            {hasDemoItems ? "Sample Testimonials (Demo Content)" : "Client Testimonials"}
          </h2>
          {hasDemoItems && (
            <p className="mt-2 inline-block rounded-full border border-gold/40 bg-ivory px-3.5 py-1 text-[11px] font-medium text-bronze">
              Illustrative sample client feedback for platform demonstration
            </p>
          )}
        </RevealSection>

        <AnimatePresence mode="wait">
          <motion.div
            key={page}
            initial={shouldReduceMotion ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: -8 }}
            transition={{ duration: 0.35 }}
            className="mt-12 grid gap-6 md:grid-cols-3"
          >
            {visible.map((t) => (
              <div
                key={t._id}
                className="flex flex-col rounded-2xl border border-beige bg-ivory p-6 shadow-sm transition hover:border-gold/70"
              >
                <div className="mb-4 flex items-center justify-between">
                  <Quote className="h-6 w-6 text-gold" />
                  <div className="flex gap-0.5 text-gold-dark">
                    {Array.from({ length: t.rating || 5 }).map((_, i) => (
                      <Star key={i} className="h-3.5 w-3.5 fill-current" />
                    ))}
                  </div>
                </div>
                <p className="flex-1 text-sm italic leading-relaxed text-charcoal">
                  "{t.quote}"
                </p>
                <div className="mt-5 border-t border-beige pt-3">
                  <p className="font-heading text-base font-semibold text-charcoal">
                    {t.clientName}
                  </p>
                  <p className="text-xs text-neutral-600">
                    {[t.clientTitle, t.location].filter(Boolean).join(" • ")}
                  </p>
                </div>
              </div>
            ))}
          </motion.div>
        </AnimatePresence>

        {totalPages > 1 && (
          <div className="mt-8 flex items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => setPage((p) => (p - 1 + totalPages) % totalPages)}
              aria-label="Previous testimonials"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-beige bg-ivory text-charcoal hover:border-gold"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <div className="flex gap-1.5">
              {Array.from({ length: totalPages }).map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setPage(idx)}
                  aria-label={`Testimonial page ${idx + 1}`}
                  className={`h-2 rounded-full transition-all ${
                    idx === page ? "w-6 bg-gold" : "w-2 bg-beige"
                  }`}
                />
              ))}
            </div>
            <button
              type="button"
              onClick={() => setPage((p) => (p + 1) % totalPages)}
              aria-label="Next testimonials"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-beige bg-ivory text-charcoal hover:border-gold"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
