import { ChevronLeft, ChevronRight } from "lucide-react";

export default function Pagination({ pagination, onPageChange }) {
  if (!pagination || pagination.totalPages <= 1) return null;

  const { page, totalPages, total } = pagination;
  const pages = [];
  const start = Math.max(1, page - 2);
  const end = Math.min(totalPages, page + 2);
  for (let i = start; i <= end; i += 1) pages.push(i);

  return (
    <div className="mt-8 flex flex-wrap items-center justify-center gap-3 border-t border-beige pt-5 sm:justify-between sm:gap-4">
      <p className="text-xs text-neutral-600">
        Page <span className="font-semibold text-charcoal">{page}</span> of{" "}
        <span className="font-semibold text-charcoal">{totalPages}</span> ({total}{" "}
        total)
      </p>

      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={() => onPageChange(page - 1)}
          disabled={page <= 1}
          className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-beige bg-white text-charcoal hover:border-gold disabled:opacity-40"
          aria-label="Previous page"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>

        {pages.map((num) => (
          <button
            key={num}
            type="button"
            onClick={() => onPageChange(num)}
            className={`h-9 min-w-[2.25rem] rounded-lg px-2.5 text-xs font-semibold transition ${
              num === page
                ? "bg-gold text-charcoal shadow-sm"
                : "border border-beige bg-white text-charcoal hover:border-gold"
            }`}
          >
            {num}
          </button>
        ))}

        <button
          type="button"
          onClick={() => onPageChange(page + 1)}
          disabled={page >= totalPages}
          className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-beige bg-white text-charcoal hover:border-gold disabled:opacity-40"
          aria-label="Next page"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
