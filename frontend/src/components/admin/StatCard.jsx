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
    <div className="rounded-2xl border border-beige bg-white p-5 shadow-sm transition hover:border-gold/70 hover:shadow-md">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
            {title}
          </p>
          <p className="mt-2 font-heading text-2xl font-bold text-charcoal sm:text-3xl">
            {isNumeric ? <AnimatedCounter value={value} /> : value ?? 0}
          </p>
          {subtitle && (
            <p className="mt-1 text-xs text-neutral-500">{subtitle}</p>
          )}
        </div>
        {Icon && (
          <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${accentBg}`}>
            <Icon className="h-5 w-5" />
          </div>
        )}
      </div>
    </div>
  );
}
