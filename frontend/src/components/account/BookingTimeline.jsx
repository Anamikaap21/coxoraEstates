import { CheckCircle2 } from "lucide-react";
import { formatDate } from "../../utils/formatDate";

export default function BookingTimeline({ history = [] }) {
  if (!history || history.length === 0) {
    return (
      <p className="text-sm text-neutral-500">No status updates recorded yet.</p>
    );
  }

  return (
    <ol className="relative space-y-5 border-l-2 border-gold/40 pl-5">
      {history.map((item, idx) => (
        <li key={item._id || idx} className="relative">
          <span className="absolute -left-[27px] top-1 flex h-4 w-4 items-center justify-center rounded-full bg-gold text-charcoal">
            <CheckCircle2 className="h-3 w-3" />
          </span>
          <div className="rounded-xl border border-beige bg-ivory/70 p-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-charcoal">
                {item.toStatus?.replace(/_/g, " ")}
              </span>
              <span className="text-[11px] text-neutral-500">
                {formatDate(item.createdAt, true)}
              </span>
            </div>
            {item.remarks && (
              <p className="mt-1.5 text-xs text-neutral-700">{item.remarks}</p>
            )}
          </div>
        </li>
      ))}
    </ol>
  );
}
