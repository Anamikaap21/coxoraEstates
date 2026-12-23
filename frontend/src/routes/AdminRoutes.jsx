import { lazy } from "react";
import { Navigate, Route } from "react-router-dom";
import AdminLayout from "../layouts/AdminLayout";
import AuthLayout from "../layouts/AuthLayout";
import ProtectedRoute from "./ProtectedRoute";
import RoleRoute from "./RoleRoute";

const AdminLogin = lazy(() => import("../pages/auth/AdminLogin"));
const AdminDashboard = lazy(() => import("../pages/admin/Dashboard"));
const AdminPropertyList = lazy(() =>
  import("../pages/admin/properties/PropertyList")
);
const AddProperty = lazy(() => import("../pages/admin/properties/AddProperty"));
const EditProperty = lazy(() =>
  import("../pages/admin/properties/EditProperty")
);
const CategoryManagement = lazy(() =>
  import("../pages/admin/categories/CategoryManagement")
);
const AdminBookingList = lazy(() =>
  import("../pages/admin/bookings/BookingList")
);
const AdminBookingDetails = lazy(() =>
  import("../pages/admin/bookings/BookingDetails")
);
const VerificationList = lazy(() =>
  import("../pages/admin/documents/VerificationList")
);
const VerifyDocuments = lazy(() =>
  import("../pages/admin/documents/VerifyDocuments")
);
const CustomerList = lazy(() =>
  import("../pages/admin/customers/CustomerList")
);
const CustomerDetails = lazy(() =>
  import("../pages/admin/customers/CustomerDetails")
);
const EnquiryList = lazy(() => import("../pages/admin/enquiries/EnquiryList"));
const EnquiryDetails = lazy(() =>
  import("../pages/admin/enquiries/EnquiryDetails")
);
const SellRequestList = lazy(() =>
  import("../pages/admin/sellRequests/SellRequestList")
);
const AdminSellRequestDetails = lazy(() =>
  import("../pages/admin/sellRequests/SellRequestDetails")
);
const RentalManagement = lazy(() =>
  import("../pages/admin/rentals/RentalManagement")
);
const SiteVisitManagement = lazy(() =>
  import("../pages/admin/siteVisits/SiteVisitManagement")
);
const AdminTestimonials = lazy(() =>
  import("../pages/admin/content/Testimonials")
);
const Reports = lazy(() => import("../pages/admin/reports/Reports"));
const GeneralSettings = lazy(() =>
  import("../pages/admin/settings/GeneralSettings")
);
const AdminManagement = lazy(() =>
  import("../pages/admin/settings/AdminManagement")
);
const AdminProfile = lazy(() => import("../pages/admin/Profile"));

export function renderAdminRoutes() {
  return (
    <>
      <Route element={<AuthLayout />}>
        <Route path="/admin/login" element={<AdminLogin />} />
      </Route>

      <Route element={<ProtectedRoute portal="admin" redirectTo="/admin/login" />}>
        <Route
          element={
            <RoleRoute
              portal="admin"
              allowedRoles={["admin", "super_admin"]}
              redirectTo="/admin/login"
            />
          }
        >
          <Route element={<AdminLayout />}>
            <Route
              path="/admin"
              element={<Navigate to="/admin/dashboard" replace />}
            />
            <Route path="/admin/dashboard" element={<AdminDashboard />} />
            <Route path="/admin/properties" element={<AdminPropertyList />} />
            <Route path="/admin/properties/add" element={<AddProperty />} />
            <Route path="/admin/properties/:id/edit" element={<EditProperty />} />
            <Route path="/admin/categories" element={<CategoryManagement />} />
            <Route path="/admin/bookings" element={<AdminBookingList />} />
            <Route path="/admin/bookings/:id" element={<AdminBookingDetails />} />
            <Route path="/admin/documents" element={<VerificationList />} />
            <Route path="/admin/documents/:id" element={<VerifyDocuments />} />
            <Route path="/admin/customers" element={<CustomerList />} />
            <Route path="/admin/customers/:id" element={<CustomerDetails />} />
            <Route path="/admin/enquiries" element={<EnquiryList />} />
            <Route path="/admin/enquiries/:id" element={<EnquiryDetails />} />
            <Route path="/admin/sell-requests" element={<SellRequestList />} />
            <Route
              path="/admin/sell-requests/:id"
              element={<AdminSellRequestDetails />}
            />
            <Route path="/admin/rentals" element={<RentalManagement />} />
            <Route path="/admin/site-visits" element={<SiteVisitManagement />} />
            <Route
              path="/admin/content/*"
              element={<Navigate to="/admin/dashboard" replace />}
            />
            <Route path="/admin/testimonials" element={<AdminTestimonials />} />
            <Route path="/admin/reports" element={<Reports />} />
            <Route path="/admin/settings" element={<GeneralSettings />} />
            <Route
              path="/admin/admin-management"
              element={<AdminManagement />}
            />
            <Route path="/admin/profile" element={<AdminProfile />} />
          </Route>
        </Route>
      </Route>
    </>
  );
}
