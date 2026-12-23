import { Link, useLocation } from "react-router-dom";
import { ChevronRight } from "lucide-react";

const ACCOUNT_TABS = [
  { label: "Profile", to: "/account/profile" },
  { label: "My Bookings", to: "/account/bookings" },
  { label: "Documents", to: "/account/documents" },
  { label: "Sell Requests", to: "/account/sell-requests" },
  { label: "Site Visits", to: "/account/site-visits" },
  { label: "Wishlist", to: "/account/wishlist" },
  { label: "Notifications", to: "/account/notifications" },
  { label: "Password", to: "/account/change-password" },
];

export default function AccountPageHeader({
  title,
  subtitle,
  breadcrumbLabel,
  action,
  showTabs = true,
}) {
  const location = useLocation();

  return (
    <section className="relative overflow-hidden border-b border-beige bg-ivory text-charcoal">
      <img
        src="/images/backgrounds/bg-login-interior.webp"
        alt=""
        aria-hidden="true"
        className="absolute inset-0 h-full w-full object-cover opacity-100"
      />
      <div
        aria-hidden="true"
        className="cx-hero-scrim pointer-events-none absolute inset-0"
      />

      <div className="cx-container relative z-10 py-9 md:py-11">
        {/* Breadcrumbs */}
        <nav
          aria-label="Breadcrumb"
          className="mb-3 flex flex-wrap items-center gap-1.5 text-xs text-neutral-700"
        >
          <Link to="/" className="hover:text-bronze">
            Home
          </Link>
          <ChevronRight className="h-3.5 w-3.5 text-gold-dark" />
          <Link to="/account/profile" className="hover:text-bronze">
            My Account
          </Link>
          {breadcrumbLabel && (
            <>
              <ChevronRight className="h-3.5 w-3.5 text-gold-dark" />
              <span className="font-semibold text-bronze">
                {breadcrumbLabel}
              </span>
            </>
          )}
        </nav>

        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h1 className="font-heading text-2xl font-bold text-charcoal sm:text-3xl">
              {title}
            </h1>
            {subtitle && (
              <p className="mt-1.5 max-w-2xl text-sm font-medium text-neutral-800">
                {subtitle}
              </p>
            )}
          </div>
          {action && <div className="shrink-0">{action}</div>}
        </div>

        {/* Integrated horizontal account navigation */}
        {showTabs && (
          <nav
            aria-label="Account sections"
            className="mt-6 flex gap-2 overflow-x-auto pb-1"
          >
            {ACCOUNT_TABS.map((tab) => {
              const active =
                location.pathname === tab.to ||
                (tab.to !== "/account/profile" &&
                  location.pathname.startsWith(tab.to));
              return (
                <Link
                  key={tab.to}
                  to={tab.to}
                  className={`whitespace-nowrap rounded-full border px-3.5 py-1.5 text-xs font-semibold shadow-sm transition ${
                    active
                      ? "border-gold bg-gold text-charcoal"
                      : "border-beige bg-white/95 text-charcoal hover:border-gold hover:bg-white"
                  }`}
                >
                  {tab.label}
                </Link>
              );
            })}
          </nav>
        )}
      </div>
    </section>
  );
}
