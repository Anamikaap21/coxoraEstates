import { Building2 } from "lucide-react";

export default function EmptyState({
  icon: Icon = Building2,
  title = "No records found",
  description = "Try adjusting your search or filter criteria.",
  action = null,
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-gold/50 bg-white/80 px-6 py-14 text-center">
      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-ivory text-gold-dark">
        <Icon className="h-7 w-7" />
      </div>
      <h3 className="font-heading text-xl font-semibold text-charcoal">
        {title}
      </h3>
      <p className="mt-2 max-w-md text-sm text-neutral-600">{description}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
