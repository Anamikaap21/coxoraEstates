import { useEffect } from "react";
import { Navigate, Outlet, useLocation } from "react-router-dom";
import Loader from "../components/common/Loader";
import useAdminAuth from "../hooks/useAdminAuth";
import useAuth from "../hooks/useAuth";

export default function ProtectedRoute({
  portal = "customer",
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

  const { isAuthenticated, loading } =
    portal === "admin" ? adminAuth : customerAuth;

  if (loading) {
    return <Loader fullScreen label="Verifying session..." />;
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

  return <Outlet />;
}
