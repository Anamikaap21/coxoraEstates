import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Bell,
  Building2,
  CalendarCheck,
  ChevronDown,
  FileCheck2,
  Heart,
  KeyRound,
  LogOut,
  MapPin,
  User,
} from "lucide-react";
import toast from "react-hot-toast";
import useAuth from "../../hooks/useAuth";

const MENU_ITEMS = [
  { label: "My Profile", to: "/account/profile", icon: User },
  { label: "My Bookings", to: "/account/bookings", icon: CalendarCheck },
  { label: "My Documents", to: "/account/documents", icon: FileCheck2 },
  { label: "My Sell Requests", to: "/account/sell-requests", icon: Building2 },
  { label: "My Site Visits", to: "/account/site-visits", icon: MapPin },
  { label: "Wishlist", to: "/account/wishlist", icon: Heart },
  { label: "Notifications", to: "/account/notifications", icon: Bell },
  { label: "Change Password", to: "/account/change-password", icon: KeyRound },
];

export default function ProfileDropdown({ unreadCount = 0 }) {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const containerRef = useRef(null);
  const menuItemsRef = useRef([]);
  const location = useLocation();
  const navigate = useNavigate();

  const firstName = user?.fullName?.trim()?.split(/\s+/)[0] || "Account";

  const closeMenu = useCallback(() => {
    setOpen(false);
  }, []);

  useEffect(() => {
    closeMenu();
  }, [location.key, location.pathname, location.search, location.hash, closeMenu]);

  useEffect(() => {
    window.addEventListener("popstate", closeMenu);
    return () => window.removeEventListener("popstate", closeMenu);
  }, [closeMenu]);

  useEffect(() => {
    if (!open) return;

    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        closeMenu();
      }
    };

    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        closeMenu();
        return;
      }

      const items = menuItemsRef.current.filter(Boolean);
      if (items.length === 0) return;

      const currentIndex = items.indexOf(document.activeElement);
      if (e.key === "ArrowDown") {
        e.preventDefault();
        const next = items[(currentIndex + 1) % items.length];
        next?.focus();
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        const prev = items[(currentIndex - 1 + items.length) % items.length];
        prev?.focus();
      } else if (e.key === "Home") {
        e.preventDefault();
        items[0]?.focus();
      } else if (e.key === "End") {
        e.preventDefault();
        items[items.length - 1]?.focus();
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("touchstart", handleClickOutside, { passive: true });
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("touchstart", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open, closeMenu]);

  const handleLogout = async () => {
    closeMenu();
    await logout();
    toast.success("You have been signed out.");
    if (location.pathname.startsWith("/account")) {
      navigate("/", { replace: true });
    }
  };

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-haspopup="menu"
        aria-label="Customer account menu"
        className="flex items-center gap-2 rounded-full border border-gold/45 bg-ivory px-3 py-1.5 text-sm font-medium text-charcoal shadow-sm transition hover:border-gold hover:bg-white focus:outline-none focus:ring-2 focus:ring-gold/50"
      >
        <span className="relative flex h-7 w-7 items-center justify-center rounded-full bg-charcoal text-xs font-semibold text-gold-light">
          {user?.avatarUrl ? (
            <img
              src={user.avatarUrl}
              alt={user.fullName}
              className="h-full w-full rounded-full object-cover"
            />
          ) : (
            <User className="h-3.5 w-3.5" />
          )}
          {unreadCount > 0 && (
            <span
              className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full border-2 border-white bg-gold"
              aria-hidden="true"
            />
          )}
        </span>
        <span className="max-w-[110px] truncate font-semibold text-charcoal">
          {firstName}
        </span>
        <ChevronDown
          className={`h-4 w-4 text-bronze transition-transform duration-200 ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>

      {open && (
        <motion.div
          initial={{ opacity: 0, y: 8, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.14, ease: "easeOut" }}
          role="menu"
          aria-label="Account options"
          className="absolute right-0 z-50 mt-2.5 w-72 max-w-[calc(100vw-2rem)] origin-top-right overflow-hidden rounded-2xl border border-gold/35 bg-white shadow-luxury"
        >
          {/* Customer Summary */}
          <div className="border-b border-beige bg-ivory/80 px-4 py-3.5">
            <p className="truncate font-heading text-sm font-bold text-charcoal">
              {user?.fullName}
            </p>
            <p className="truncate text-xs text-neutral-600">{user?.email}</p>
          </div>

          {/* Links */}
          <div className="p-2">
            {MENU_ITEMS.map((item, idx) => {
              const Icon = item.icon;
              const active =
                location.pathname === item.to ||
                (item.to !== "/account/profile" &&
                  location.pathname.startsWith(`${item.to}/`));

              return (
                <Link
                  key={item.to}
                  ref={(el) => {
                    menuItemsRef.current[idx] = el;
                  }}
                  to={item.to}
                  role="menuitem"
                  onClick={closeMenu}
                  className={`flex items-center justify-between rounded-xl px-3 py-2 text-xs font-medium transition focus:outline-none focus:ring-2 focus:ring-gold/50 ${
                    active
                      ? "bg-ivory font-semibold text-bronze"
                      : "text-charcoal hover:bg-ivory/70 hover:text-bronze"
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <Icon className="h-4 w-4 text-gold-dark" />
                    {item.label}
                  </span>
                  {item.to === "/account/notifications" && unreadCount > 0 && (
                    <span className="rounded-full bg-gold px-2 py-0.5 text-[10px] font-bold text-charcoal">
                      {unreadCount > 99 ? "99+" : unreadCount}
                    </span>
                  )}
                </Link>
              );
            })}
          </div>

          {/* Logout */}
          <div className="border-t border-beige p-2">
            <button
              ref={(el) => {
                menuItemsRef.current[MENU_ITEMS.length] = el;
              }}
              type="button"
              role="menuitem"
              onClick={handleLogout}
              className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-semibold text-red-700 transition hover:bg-red-50 focus:outline-none focus:ring-2 focus:ring-red-300"
            >
              <LogOut className="h-4 w-4" />
              Logout
            </button>
          </div>
        </motion.div>
      )}
    </div>
  );
}
