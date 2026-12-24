import { Link } from "react-router-dom";
import { ExternalLink, Menu } from "lucide-react";
import useAdminAuth from "../../hooks/useAdminAuth";

export default function AdminHeader({ onOpenSidebar }) {
  const { user } = useAdminAuth();

  return (
    <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center justify-between gap-2 border-b border-beige bg-white px-3 sm:px-6">
      <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
        <button
          type="button"
          onClick={onOpenSidebar}
          className="shrink-0 rounded-lg border border-beige p-2 text-charcoal transition hover:bg-ivory lg:hidden"
          aria-label="Open menu"
        >
          <Menu className="h-5 w-5" />
        </button>
        <div className="min-w-0">
          <p className="truncate text-[10px] font-semibold uppercase tracking-wider text-bronze sm:text-[11px]">
            Coxora Operations Console
          </p>
          <p className="flex items-center gap-1.5 truncate text-xs font-semibold text-charcoal sm:text-sm">
            <span className="truncate">{user?.fullName}</span>
            <span className="hidden shrink-0 rounded bg-ivory px-1.5 py-0.5 text-[10px] uppercase text-bronze sm:inline">
              {user?.role?.replace("_", " ")}
            </span>
          </p>
        </div>
      </div>

      <Link
        to="/"
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Open Public Site"
        className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-beige bg-ivory px-2.5 py-1.5 text-xs font-semibold text-charcoal transition hover:border-gold sm:px-3"
      >
        <span className="hidden sm:inline">Public Site</span>
        <ExternalLink className="h-3.5 w-3.5" />
      </Link>
    </header>
  );
}
