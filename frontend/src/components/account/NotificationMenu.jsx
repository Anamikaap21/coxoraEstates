import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Bell, CheckCheck, ArrowRight } from "lucide-react";
import toast from "react-hot-toast";
import {
  getMyNotifications,
  markAllNotificationsRead,
  markNotificationRead,
} from "../../services/notificationService";
import { sanitizeReturnUrl } from "../../context/AuthContext";
import { formatDate } from "../../utils/formatDate";
import useAuth from "../../hooks/useAuth";

export default function NotificationMenu({ onUnreadChange }) {
  const { isAuthenticated, isAdmin } = useAuth();
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const containerRef = useRef(null);
  const location = useLocation();
  const navigate = useNavigate();

  const loadNotifications = useCallback(async () => {
    if (!isAuthenticated || isAdmin) return;
    try {
      setLoading(true);
      const res = await getMyNotifications({ limit: 6 });
      const list = res.items || [];
      const count = res.unreadCount ?? list.filter((n) => !n.isRead).length;
      setItems(list);
      setUnreadCount(count);
      onUnreadChange?.(count);
    } catch {
      // Keep quiet on passive header fetch failure
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated, isAdmin, onUnreadChange]);

  useEffect(() => {
    loadNotifications();

    const handleUpdated = () => loadNotifications();
    const handleLoggedOut = () => {
      setItems([]);
      setUnreadCount(0);
      setOpen(false);
      onUnreadChange?.(0);
    };

    window.addEventListener("coxora:notifications-updated", handleUpdated);
    window.addEventListener("coxora:logged-out", handleLoggedOut);
    return () => {
      window.removeEventListener("coxora:notifications-updated", handleUpdated);
      window.removeEventListener("coxora:logged-out", handleLoggedOut);
    };
  }, [loadNotifications, onUnreadChange]);

  useEffect(() => {
    setOpen(false);
  }, [location.key, location.pathname, location.search, location.hash]);

  useEffect(() => {
    if (!open) return;
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    const handleEscape = (e) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("touchstart", handleClickOutside, { passive: true });
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("touchstart", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [open]);

  const handleNotificationClick = async (item) => {
    if (!item.isRead) {
      try {
        await markNotificationRead(item._id);
        setItems((prev) =>
          prev.map((n) => (n._id === item._id ? { ...n, isRead: true } : n))
        );
        const nextCount = Math.max(0, unreadCount - 1);
        setUnreadCount(nextCount);
        onUnreadChange?.(nextCount);
      } catch {
        // ignore
      }
    }
    setOpen(false);
    if (item.link) {
      const target = sanitizeReturnUrl(item.link, "/account/notifications");
      navigate(target);
    }
  };

  const handleMarkAll = async () => {
    try {
      await markAllNotificationsRead();
      setItems((prev) => prev.map((n) => ({ ...n, isRead: true })));
      setUnreadCount(0);
      onUnreadChange?.(0);
      window.dispatchEvent(new CustomEvent("coxora:notifications-updated"));
      toast.success("All notifications marked as read");
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => {
          const next = !open;
          setOpen(next);
          if (next) loadNotifications();
        }}
        aria-label="Notifications"
        aria-expanded={open}
        className="relative flex h-9 w-9 items-center justify-center rounded-full border border-beige bg-ivory text-charcoal transition hover:border-gold hover:bg-white"
      >
        <Bell className="h-4 w-4 text-bronze" />
        {unreadCount > 0 && (
          <span className="absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-gold px-1 text-[10px] font-bold text-charcoal">
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <motion.div
          initial={{ opacity: 0, y: 8, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.14, ease: "easeOut" }}
          className="absolute right-0 z-50 mt-2.5 w-80 max-w-[calc(100vw-2rem)] origin-top-right overflow-hidden rounded-2xl border border-gold/35 bg-white shadow-luxury"
        >
            <div className="flex items-center justify-between border-b border-beige bg-ivory/80 px-4 py-3">
              <div>
                <p className="font-heading text-sm font-bold text-charcoal">
                  Notifications
                </p>
                <p className="text-[11px] text-neutral-500">
                  {unreadCount} unread update{unreadCount === 1 ? "" : "s"}
                </p>
              </div>
              {unreadCount > 0 && (
                <button
                  type="button"
                  onClick={handleMarkAll}
                  className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-semibold text-bronze hover:bg-white"
                >
                  <CheckCheck className="h-3.5 w-3.5" /> Mark all
                </button>
              )}
            </div>

            <div className="max-h-80 divide-y divide-beige overflow-y-auto">
              {loading && items.length === 0 ? (
                <p className="p-4 text-center text-xs text-neutral-500">
                  Loading notifications...
                </p>
              ) : items.length === 0 ? (
                <p className="p-5 text-center text-xs text-neutral-500">
                  You have no notifications yet.
                </p>
              ) : (
                items.map((item) => (
                  <button
                    key={item._id}
                    type="button"
                    onClick={() => handleNotificationClick(item)}
                    className={`flex w-full items-start gap-2.5 px-4 py-3 text-left transition hover:bg-ivory/70 ${
                      !item.isRead ? "bg-ivory/50" : "bg-white"
                    }`}
                  >
                    <span
                      className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${
                        !item.isRead ? "bg-gold" : "bg-transparent"
                      }`}
                    />
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-semibold text-charcoal">
                        {item.title}
                      </p>
                      <p className="mt-0.5 line-clamp-2 text-[11px] text-neutral-600">
                        {item.message}
                      </p>
                      <p className="mt-1 text-[10px] text-neutral-400">
                        {formatDate(item.createdAt, true)}
                      </p>
                    </div>
                  </button>
                ))
              )}
            </div>

            <div className="border-t border-beige bg-ivory/60 px-4 py-2.5 text-center">
              <Link
                to="/account/notifications"
                onClick={() => setOpen(false)}
                className="inline-flex items-center gap-1 text-xs font-semibold text-bronze hover:underline"
              >
                View All Notifications <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </motion.div>
        )}
    </div>
  );
}
