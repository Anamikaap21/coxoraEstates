import { lazy } from "react";
import { Navigate, Route } from "react-router-dom";
import PublicLayout from "../layouts/PublicLayout";
import ProtectedRoute from "./ProtectedRoute";
import RoleRoute from "./RoleRoute";

const AccountProfile = lazy(() => import("../pages/account/Profile"));
const BookProperty = lazy(() => import("../pages/account/BookProperty"));
const MyBookings = lazy(() => import("../pages/account/MyBookings"));
const BookingDetails = lazy(() => import("../pages/account/BookingDetails"));
const MyDocuments = lazy(() => import("../pages/account/MyDocuments"));
const MySellRequests = lazy(() => import("../pages/account/MySellRequests"));
const SellRequestDetails = lazy(() =>
  import("../pages/account/SellRequestDetails")
);
const MySiteVisits = lazy(() => import("../pages/account/MySiteVisits"));
const Wishlist = lazy(() => import("../pages/account/Wishlist"));
const Notifications = lazy(() => import("../pages/account/Notifications"));
const ChangePassword = lazy(() => import("../pages/account/ChangePassword"));

export function renderAccountRoutes() {
  return (
    <Route element={<PublicLayout />}>
      <Route element={<ProtectedRoute />}>
        <Route element={<RoleRoute allowedRoles={["customer"]} />}>
          <Route
            path="/account"
            element={<Navigate to="/account/profile" replace />}
          />
          <Route
            path="/account/dashboard"
            element={<Navigate to="/account/profile" replace />}
          />
          <Route
            path="/customer/dashboard"
            element={<Navigate to="/account/profile" replace />}
          />
          <Route
            path="/customer/*"
            element={<Navigate to="/account/profile" replace />}
          />
          <Route path="/account/profile" element={<AccountProfile />} />
          <Route
            path="/account/book-property/:propertyId"
            element={<BookProperty />}
          />
          <Route path="/account/bookings" element={<MyBookings />} />
          <Route path="/account/bookings/:id" element={<BookingDetails />} />
          <Route path="/account/documents" element={<MyDocuments />} />
          <Route path="/account/sell-requests" element={<MySellRequests />} />
          <Route
            path="/account/sell-requests/:id"
            element={<SellRequestDetails />}
          />
          <Route path="/account/site-visits" element={<MySiteVisits />} />
          <Route path="/account/wishlist" element={<Wishlist />} />
          <Route path="/account/notifications" element={<Notifications />} />
          <Route
            path="/account/change-password"
            element={<ChangePassword />}
          />
        </Route>
      </Route>
    </Route>
  );
}
