import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import AccountPageHeader from "../../components/account/AccountPageHeader";
import Button from "../../components/common/Button";
import EmptyState from "../../components/common/EmptyState";
import Loader from "../../components/common/Loader";
import { sanitizeReturnUrl } from "../../context/AuthContext";
import {
  getMyNotifications,
  markAllNotificationsRead,
  markNotificationRead,
} from "../../services/notificationService";
import { formatDate } from "../../utils/formatDate";

export default function Notifications() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    getMyNotifications()
      .then((data) => setItems(data.items || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    document.title = "Notifications | Coxora Estates";
    load();
  }, []);

  const handleMarkRead = async (id) => {
    await markNotificationRead(id);
    setItems((prev) =>
      prev.map((n) => (n._id === id ? { ...n, isRead: true } : n))
    );
    window.dispatchEvent(new CustomEvent("coxora:notifications-updated"));
  };

  const handleReadAll = async () => {
    await markAllNotificationsRead();
    toast.success("All notifications marked as read");
    setItems((prev) => prev.map((n) => ({ ...n, isRead: true })));
    window.dispatchEvent(new CustomEvent("coxora:notifications-updated"));
  };

  return (
    <div>
      <AccountPageHeader
        title="Notifications"
        subtitle="Real-time updates on bookings, document verification, site visits, and sell requests."
        breadcrumbLabel="Notifications"
        action={
          items.some((i) => !i.isRead) ? (
            <Button size="sm" onClick={handleReadAll}>
              Mark All Read
            </Button>
          ) : null
        }
      />

      <div className="cx-container py-10">
        <div className="mx-auto max-w-3xl">
          {loading ? (
            <Loader label="Loading notifications..." />
          ) : items.length === 0 ? (
            <EmptyState
              title="No notifications yet"
              description="You'll be notified here whenever your booking or document status changes."
            />
          ) : (
            <div className="space-y-3">
              {items.map((n) => (
                <div
                  key={n._id}
                  className={`rounded-2xl border p-4 shadow-sm transition ${
                    n.isRead
                      ? "border-beige bg-white"
                      : "border-gold/60 bg-gold/10"
                  }`}
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <h3 className="font-semibold text-charcoal">{n.title}</h3>
                      <p className="mt-1 text-sm text-neutral-700">
                        {n.message}
                      </p>
                      <p className="mt-1 text-[11px] text-neutral-500">
                        {formatDate(n.createdAt, true)}
                      </p>
                    </div>
                    <div className="flex gap-2">
                      {n.link && (
                        <Link
                          to={sanitizeReturnUrl(n.link, "/account/notifications")}
                          className="rounded-lg bg-charcoal px-3 py-1.5 text-xs font-semibold text-gold-light"
                        >
                          Open
                        </Link>
                      )}
                      {!n.isRead && (
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => handleMarkRead(n._id)}
                        >
                          Mark read
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
