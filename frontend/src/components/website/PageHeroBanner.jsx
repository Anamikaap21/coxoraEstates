import { motion, useReducedMotion } from "framer-motion";

export default function PageHeroBanner({
  eyebrow = "Coxora Estates",
  title,
  subtitle = "",
  backgroundImage = "/images/backgrounds/bg-all-properties-skyline.webp",
  children = null,
}) {
  const shouldReduceMotion = useReducedMotion();

  return (
    <section className="relative overflow-hidden border-b border-beige bg-ivory py-16 sm:py-24">
      <img
        src={backgroundImage}
        alt={title}
        className="absolute inset-0 h-full w-full object-cover opacity-100"
      />
      <div
        aria-hidden="true"
        className="cx-hero-scrim pointer-events-none absolute inset-0"
      />
      <div className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-gold/70 to-transparent" />

      <div className="cx-container relative z-10">
        <motion.div
          initial={shouldReduceMotion ? false : { opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55 }}
          className="max-w-2xl"
        >
          <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.24em] text-bronze">
            <span className="h-px w-6 bg-gold-dark" />
            {eyebrow}
          </span>
          <h1 className="mt-3 font-heading text-3xl font-bold leading-tight text-charcoal sm:text-5xl">
            {title}
          </h1>
          {subtitle && (
            <p className="mt-4 max-w-xl text-sm font-medium leading-relaxed text-neutral-800 sm:text-base">
              {subtitle}
            </p>
          )}
          {children && <div className="mt-6">{children}</div>}
        </motion.div>
      </div>
    </section>
  );
}
