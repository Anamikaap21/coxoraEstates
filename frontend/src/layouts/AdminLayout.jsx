import { useEffect, useState } from "react";
import { Outlet, useLocation, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import AdminHeader from "../components/admin/AdminHeader";
import AdminSidebar from "../components/admin/AdminSidebar";
import useAdminAuth from "../hooks/useAdminAuth";
import { acquireScrollLock, releaseScrollLock } from "../utils/scrollLock";

export default function AdminLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { logout } = useAdminAuth();
  const navigate = useNavigate();
  const location = useLocation();

  // Ensure mobile drawer closes on any navigation or browser history change
  useEffect(() => {
    setSidebarOpen(false);
  }, [location.key, location.pathname, location.search]);

  // Prevent background scrolling when mobile drawer is open
  useEffect(() => {
    if (!sidebarOpen) return undefined;
    const lockToken = acquireScrollLock();

    const handleEscape = (e) => {
      if (e.key === "Escape") setSidebarOpen(false);
    };
    document.addEventListener("keydown", handleEscape);

    return () => {
      releaseScrollLock(lockToken);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [sidebarOpen]);

  const handleLogout = async () => {
    setSidebarOpen(false);
    await logout();
    toast.success("Signed out of Admin Suite");
    navigate("/admin/login");
  };

  return (
    <div className="cx-admin-shell flex w-full overflow-hidden bg-ivory text-charcoal">
      <AdminSidebar
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        onLogout={handleLogout}
      />

      {/* Right column offset by fixed desktop sidebar width (w-64 = 16rem) */}
      <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden lg:pl-64">
        <AdminHeader onOpenSidebar={() => setSidebarOpen(true)} />
        <main
          id="admin-main-scroll"
          data-scroll-lock-target="true"
          className={`min-h-0 min-w-0 flex-1 overflow-x-hidden p-4 sm:p-6 lg:p-8 ${
            sidebarOpen ? "overflow-y-hidden lg:overflow-y-auto" : "overflow-y-auto"
          }`}
        >
          <Outlet />
        </main>
      </div>
    </div>
  );
}
