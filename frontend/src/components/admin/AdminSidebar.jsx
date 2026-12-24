import { NavLink } from "react-router-dom";
import {
  BarChart3,
  Building2,
  CalendarCheck,
  FileBadge,
  FolderKanban,
  KeyRound,
  LayoutDashboard,
  LogOut,
  MessageSquare,
  Quote,
  ScrollText,
  Settings,
  Shield,
  Tag,
  User,
  Users,
  X,
} from "lucide-react";
import logoImg from "../../assets/images/logo.jpg";

const ADMIN_LINKS = [
  { to: "/admin/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/admin/properties", label: "Properties", icon: Building2 },
  { to: "/admin/categories", label: "Property Categories", icon: FolderKanban },
  { to: "/admin/bookings", label: "Bookings", icon: ScrollText },
  { to: "/admin/documents", label: "Document Verification", icon: FileBadge },
  { to: "/admin/sell-requests", label: "Sell Requests", icon: Tag },
  { to: "/admin/rentals", label: "Rental Management", icon: KeyRound },
  { to: "/admin/customers", label: "Customers", icon: Users },
  { to: "/admin/enquiries", label: "Enquiries", icon: MessageSquare },
  { to: "/admin/site-visits", label: "Site Visits", icon: CalendarCheck },
  { to: "/admin/testimonials", label: "Testimonials", icon: Quote },
  { to: "/admin/reports", label: "Reports", icon: BarChart3 },
  { to: "/admin/admin-management", label: "Admin Management", icon: Shield },
  { to: "/admin/settings", label: "Settings", icon: Settings },
  { to: "/admin/profile", label: "My Profile", icon: User },
];

export default function AdminSidebar({ open, onClose, onLogout }) {
  return (
    <>
      {open && (
        <div
          className="fixed inset-0 z-40 bg-black/60 lg:hidden"
          onClick={onClose}
        />
      )}
      <aside
        aria-label="Admin navigation sidebar"
        className={`cx-admin-shell fixed inset-y-0 left-0 z-50 flex w-64 max-w-[85vw] flex-col border-r border-charcoal-muted bg-charcoal text-ivory transition-transform duration-200 lg:translate-x-0 ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex h-16 shrink-0 items-center justify-between border-b border-charcoal-muted px-5">
          <div className="flex items-center gap-2.5">
            <img
              src={logoImg}
              alt="Coxora Estates"
              className="h-10 w-10 rounded-full border border-gold object-cover"
            />
            <div>
              <span className="block font-heading text-base font-bold text-gold-light">
                Coxora Estates
              </span>
              <span className="block text-[10px] uppercase tracking-widest text-neutral-400">
                Admin Suite
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-neutral-400 lg:hidden"
            aria-label="Close admin sidebar"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav data-modal-scroll="true" className="min-h-0 flex-1 space-y-1 overflow-y-auto p-3">
          {ADMIN_LINKS.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={onClose}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
                    isActive
                      ? "bg-gold text-charcoal font-semibold shadow-sm"
                      : "text-neutral-300 hover:bg-charcoal-light hover:text-gold-light"
                  }`
                }
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="shrink-0 border-t border-charcoal-muted p-3">
          <button
            type="button"
            onClick={onLogout}
            className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-red-400 hover:bg-charcoal-light"
          >
            <LogOut className="h-4 w-4" />
            <span>Logout</span>
          </button>
        </div>
      </aside>
    </>
  );
}
