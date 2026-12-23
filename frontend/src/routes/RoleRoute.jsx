import { useEffect } from "react";
import { Navigate, Outlet, useLocation } from "react-router-dom";
import Loader from "../components/common/Loader";
import useAdminAuth from "../hooks/useAdminAuth";
import useAuth from "../hooks/useAuth";

export default function RoleRoute({
  portal = "customer",
  allowedRoles = [],
  redirectTo = "/login",
}) {
  const customerAuth = useAuth();
  const adminAuth = useAdminAuth();
  const { ensureAdminSession } = adminAuth;
  const location = useLocation();

  useEffect(() => {
    if (portal === "admin") {
      ensureAdminSession?.();
    }
  }, [portal, ensureAdminSession]);

  const { user, isAuthenticated, loading } =
    portal === "admin" ? adminAuth : customerAuth;

  if (loading) {
    return <Loader fullScreen label="Checking permissions..." />;
  }

  if (!isAuthenticated) {
    return (
      <Navigate
        to={redirectTo}
        state={{ from: `${location.pathname}${location.search}` }}
        replace
      />
    );
  }

  if (!allowedRoles.includes(user?.role)) {
    const fallback = portal === "admin" ? "/admin/login" : "/";
    return <Navigate to={fallback} replace />;
  }

  return <Outlet />;
}
