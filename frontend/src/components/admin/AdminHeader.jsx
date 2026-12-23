import { Link } from "react-router-dom";
import { ExternalLink, Menu } from "lucide-react";
import useAdminAuth from "../../hooks/useAdminAuth";

export default function AdminHeader({ onOpenSidebar }) {
  const { user } = useAdminAuth();

  return (
    <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center justify-between border-b border-beige bg-white px-4 sm:px-6">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onOpenSidebar}
          className="rounded-lg border border-beige p-2 text-charcoal lg:hidden"
          aria-label="Open menu"
        >
          <Menu className="h-5 w-5" />
        </button>
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-wider text-bronze">
            Coxora Operations Console
          </p>
          <p className="text-sm font-semibold text-charcoal">
            {user?.fullName}{" "}
            <span className="ml-1 rounded bg-ivory px-1.5 py-0.5 text-[10px] uppercase text-bronze">
              {user?.role?.replace("_", " ")}
            </span>
          </p>
        </div>
      </div>

      <Link
        to="/"
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-1.5 rounded-lg border border-beige bg-ivory px-3 py-1.5 text-xs font-semibold text-charcoal hover:border-gold"
      >
        Public Site <ExternalLink className="h-3.5 w-3.5" />
      </Link>
    </header>
  );
}
