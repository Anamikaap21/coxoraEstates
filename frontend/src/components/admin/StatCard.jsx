import { AnimatedCounter } from "../common/MotionPrimitives";

export default function StatCard({
  title,
  value,
  subtitle = "",
  icon: Icon = null,
  accent = "gold",
}) {
  const accentBg =
    accent === "dark"
      ? "bg-charcoal text-gold"
      : "bg-ivory text-gold-dark";

  const isNumeric = typeof value === "number" && !Number.isNaN(value);

  return (
    <div className="min-w-0 rounded-2xl border border-beige bg-white p-4 shadow-sm transition hover:border-gold/70 hover:shadow-md sm:p-5">
      <div className="flex items-start justify-between gap-2.5 sm:gap-3">
        <div className="min-w-0">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-neutral-500 sm:text-xs">
            {title}
          </p>
          <p className="mt-1.5 break-words font-heading text-xl font-bold text-charcoal sm:mt-2 sm:text-3xl">
            {isNumeric ? <AnimatedCounter value={value} /> : value ?? 0}
          </p>
          {subtitle && (
            <p className="mt-1 text-xs text-neutral-500">{subtitle}</p>
          )}
        </div>
        {Icon && (
          <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl sm:h-11 sm:w-11 ${accentBg}`}>
            <Icon className="h-4 w-4 sm:h-5 sm:w-5" />
          </div>
        )}
      </div>
    </div>
  );
}
