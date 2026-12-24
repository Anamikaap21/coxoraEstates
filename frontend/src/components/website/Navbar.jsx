import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  Bell,
  Building2,
  CalendarCheck,
  FileCheck2,
  Heart,
  KeyRound,
  LogOut,
  MapPin,
  Menu,
  Phone,
  User,
  X,
} from "lucide-react";
import toast from "react-hot-toast";
import logoImg from "../../assets/images/logo.jpg";
import { useSettings } from "../../context/SettingsContext";
import useAuth from "../../hooks/useAuth";
import { resolveMediaUrl } from "../../utils/constants";
import { acquireScrollLock, releaseScrollLock } from "../../utils/scrollLock";
import {
  buildTelHref,
  buildWhatsAppUrl,
  getDisplayPhone,
  OFFICIAL_TEL_HREF,
} from "../../utils/whatsapp";
import NotificationMenu from "../account/NotificationMenu";
import ProfileDropdown from "../account/ProfileDropdown";
import WhatsAppIcon from "../common/WhatsAppIcon";

const NAV_LINKS = [
  { label: "Home", to: "/" },
  { label: "Buy", to: "/buy" },
  { label: "Sell", to: "/sell" },
  { label: "Rent", to: "/rent" },
  { label: "Properties", to: "/properties" },
  { label: "About Us", to: "/about" },
  { label: "Contact Us", to: "/contact" },
];

const MOBILE_ACCOUNT_LINKS = [
  { label: "My Profile", to: "/account/profile", icon: User },
  { label: "My Bookings", to: "/account/bookings", icon: CalendarCheck },
  { label: "My Documents", to: "/account/documents", icon: FileCheck2 },
  { label: "My Sell Requests", to: "/account/sell-requests", icon: Building2 },
  { label: "My Site Visits", to: "/account/site-visits", icon: MapPin },
  { label: "Wishlist", to: "/account/wishlist", icon: Heart },
  { label: "Notifications", to: "/account/notifications", icon: Bell },
  { label: "Change Password", to: "/account/change-password", icon: KeyRound },
];

export default function Navbar() {
  const { settings } = useSettings();
  const { user, loading, isAuthenticated, openAuthModal, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const headerRef = useRef(null);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    setMobileOpen(false);
  }, [location.key, location.pathname, location.search, location.hash]);

  useEffect(() => {
    if (!mobileOpen) return undefined;
    const lockToken = acquireScrollLock();
    const handleOutside = (e) => {
      if (headerRef.current && !headerRef.current.contains(e.target)) {
        setMobileOpen(false);
      }
    };
    const handleEscape = (e) => {
      if (e.key === "Escape") setMobileOpen(false);
    };
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("touchstart", handleOutside, { passive: true });
    document.addEventListener("keydown", handleEscape);
    return () => {
      releaseScrollLock(lockToken);
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("touchstart", handleOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [mobileOpen]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const logoSrc = settings.logoUrl
    ? resolveMediaUrl(settings.logoUrl)
    : logoImg;
  const displayPhone = getDisplayPhone(settings.contactPhone);
  const telHref = buildTelHref(settings.contactPhone) || OFFICIAL_TEL_HREF;
  const whatsappUrl = buildWhatsAppUrl(
    settings.whatsappNumber || settings.contactPhone
  );

  const handleMobileLogout = async () => {
    setMobileOpen(false);
    await logout();
    toast.success("You have been signed out.");
    if (location.pathname.startsWith("/account")) {
      navigate("/", { replace: true });
    }
  };

  return (
    <header
      ref={headerRef}
      className={`sticky top-0 z-40 border-b transition-all duration-300 ${
        scrolled
          ? "border-gold/30 bg-white/95 shadow-sm backdrop-blur-md"
          : "border-beige bg-white/90 backdrop-blur-md"
      }`}
    >
      <div className="hidden border-b border-gold/25 bg-charcoal text-ivory sm:block">
        <div className="cx-container flex h-9 items-center justify-between gap-4 text-xs">
          <span className="truncate text-[11px] tracking-wider text-neutral-300">
            {settings.companyTagline || "Direct Luxury & Verified Real Estate"}
          </span>
          <div className="flex shrink-0 items-center gap-4">
            {whatsappUrl && (
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Chat on WhatsApp ${displayPhone}`}
                className="inline-flex items-center gap-1.5 font-medium text-ivory transition hover:text-gold-light"
              >
                <WhatsAppIcon className="h-3.5 w-3.5 text-[#25D366]" />
                <span>{displayPhone}</span>
              </a>
            )}
            <a
              href={telHref}
              aria-label={`Call ${displayPhone}`}
              className="inline-flex items-center gap-1.5 border-l border-charcoal-muted pl-4 font-medium text-gold-light transition hover:text-gold"
            >
              <Phone className="h-3 w-3" />
              <span>Call Us</span>
            </a>
          </div>
        </div>
      </div>

      <div className="cx-container flex h-16 items-center justify-between gap-2 sm:h-20 sm:gap-4">
        {/* Brand Logo */}
        <Link to="/" className="flex min-w-0 shrink items-center gap-2.5 sm:gap-3">
          <img
            src={logoSrc}
            alt="Coxora Estates Logo"
            className="h-9 w-9 shrink-0 rounded-full border border-gold/60 object-cover shadow-sm sm:h-11 sm:w-11"
          />
          <div className="min-w-0">
            <span className="block truncate font-heading text-base font-bold tracking-wide text-charcoal sm:text-xl">
              COXORA <span className="text-gold-dark">ESTATES</span>
            </span>
            <span className="block truncate text-[9px] font-medium uppercase tracking-[0.14em] text-neutral-500 sm:text-[10px] sm:tracking-[0.22em]">
              Luxury Real Estate
            </span>
          </div>
        </Link>

        {/* Desktop Links */}
        <nav
          aria-label="Primary Navigation"
          className="hidden items-center gap-6 lg:flex"
        >
          {NAV_LINKS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === "/"}
              className={({ isActive }) =>
                `relative py-2 text-sm font-medium transition-colors ${
                  isActive
                    ? "font-semibold text-bronze"
                    : "text-charcoal/80 hover:text-charcoal"
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <span>{item.label}</span>
                  {isActive && (
                    <motion.span
                      layoutId="cx-nav-underline"
                      className="absolute bottom-0 left-0 right-0 h-0.5 rounded-full bg-gold"
                    />
                  )}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        {/* Desktop Account / Auth Controls */}
        <div className="hidden items-center gap-3 lg:flex">
          {loading ? (
            <div
              aria-hidden="true"
              className="h-9 w-28 animate-pulse rounded-full bg-beige/70"
            />
          ) : !isAuthenticated ? (
            <>
              <button
                type="button"
                onClick={() => openAuthModal({ mode: "login" })}
                className="rounded-lg px-4 py-2 text-sm font-semibold text-charcoal transition hover:bg-ivory hover:text-bronze"
              >
                Login
              </button>
              <button
                type="button"
                onClick={() => openAuthModal({ mode: "signup" })}
                className="rounded-lg bg-gold px-4 py-2 text-sm font-semibold text-charcoal shadow-gold transition hover:bg-gold-dark hover:text-white"
              >
                Sign Up
              </button>
            </>
          ) : (
            <div className="flex items-center gap-2.5">
              <NotificationMenu onUnreadChange={setUnreadCount} />
              <ProfileDropdown unreadCount={unreadCount} />
            </div>
          )}
        </div>

        {/* Mobile Controls */}
        <div className="flex items-center gap-2 lg:hidden">
          {isAuthenticated && (
            <NotificationMenu onUnreadChange={setUnreadCount} />
          )}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="rounded-lg border border-beige p-2 text-charcoal hover:bg-ivory"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? (
              <X className="h-5 w-5" />
            ) : (
              <Menu className="h-5 w-5" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden border-t border-beige bg-white shadow-lg lg:hidden"
          >
            <div className="cx-container cx-modal-body max-h-[calc(100dvh-4.5rem)] space-y-4 overflow-y-auto py-5 sm:max-h-[calc(100dvh-7.25rem)]">
              {/* Public Navigation */}
              <div className="grid gap-1">
                {NAV_LINKS.map((item) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.to === "/"}
                    onClick={() => setMobileOpen(false)}
                    className={({ isActive }) =>
                      `rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
                        isActive
                          ? "bg-ivory font-semibold text-bronze"
                          : "text-charcoal hover:bg-ivory/70"
                      }`
                    }
                  >
                    {item.label}
                  </NavLink>
                ))}
              </div>

              {/* Mobile Direct Contact */}
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-gold/35 bg-ivory/80 px-3.5 py-2.5 text-xs">
                {whatsappUrl && (
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 font-semibold text-charcoal"
                  >
                    <WhatsAppIcon className="h-4 w-4 text-[#25D366]" />
                    <span>{displayPhone}</span>
                  </a>
                )}
                <a
                  href={telHref}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-charcoal px-3 py-1.5 font-semibold text-gold-light"
                >
                  <Phone className="h-3.5 w-3.5" />
                  <span>Call Us</span>
                </a>
              </div>

              {/* Mobile Auth / Integrated Customer Account */}
              <div className="border-t border-beige pt-4">
                {loading ? (
                  <div
                    aria-hidden="true"
                    className="h-10 w-full animate-pulse rounded-xl bg-beige/70"
                  />
                ) : !isAuthenticated ? (
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        setMobileOpen(false);
                        openAuthModal({ mode: "login" });
                      }}
                      className="rounded-xl border border-beige px-4 py-2.5 text-sm font-semibold text-charcoal hover:bg-ivory"
                    >
                      Login
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setMobileOpen(false);
                        openAuthModal({ mode: "signup" });
                      }}
                      className="rounded-xl bg-gold px-4 py-2.5 text-sm font-semibold text-charcoal"
                    >
                      Sign Up
                    </button>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <div className="rounded-xl border border-gold/30 bg-ivory/80 px-3.5 py-2.5">
                      <p className="font-heading text-sm font-bold text-charcoal">
                        {user?.fullName}
                      </p>
                      <p className="truncate text-xs text-neutral-600">
                        {user?.email}
                      </p>
                    </div>
                    <div className="grid grid-cols-1 gap-1.5 min-[380px]:grid-cols-2">
                      {MOBILE_ACCOUNT_LINKS.map((item) => {
                        const Icon = item.icon;
                        const active =
                          location.pathname === item.to ||
                          (item.to !== "/account/profile" &&
                            location.pathname.startsWith(`${item.to}/`));
                        return (
                          <Link
                            key={item.to}
                            to={item.to}
                            onClick={() => setMobileOpen(false)}
                            className={`flex items-center justify-between rounded-xl border px-3 py-2 text-xs font-medium transition ${
                              active
                                ? "border-gold bg-ivory font-semibold text-bronze"
                                : "border-beige/70 text-charcoal hover:border-gold hover:bg-ivory"
                            }`}
                          >
                            <span className="flex items-center gap-2 truncate">
                              <Icon className="h-3.5 w-3.5 shrink-0 text-gold-dark" />
                              <span className="truncate">{item.label}</span>
                            </span>
                            {item.to === "/account/notifications" &&
                              unreadCount > 0 && (
                                <span className="ml-1 rounded-full bg-gold px-1.5 py-0.5 text-[10px] font-bold text-charcoal">
                                  {unreadCount}
                                </span>
                              )}
                          </Link>
                        );
                      })}
                    </div>
                    <button
                      type="button"
                      onClick={handleMobileLogout}
                      className="flex w-full items-center justify-center gap-2 rounded-xl border border-red-200 px-4 py-2.5 text-xs font-semibold text-red-700 hover:bg-red-50"
                    >
                      <LogOut className="h-4 w-4" /> Logout
                    </button>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
