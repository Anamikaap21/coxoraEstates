import { Link, useLocation, useNavigate } from "react-router-dom";
import LoginForm from "../../components/auth/LoginForm";
import { sanitizeReturnUrl } from "../../context/AuthContext";

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const from = sanitizeReturnUrl(location.state?.from, "/");

  const handleSuccess = (user) => {
    if (["admin", "super_admin"].includes(user?.role)) {
      navigate("/admin/dashboard", { replace: true });
    } else {
      navigate(from, { replace: true });
    }
  };

  return (
    <div>
      <h1 className="font-heading text-2xl font-bold text-charcoal">
        Customer Sign In
      </h1>
      <p className="mt-1 text-sm text-neutral-600">
        Access your saved properties, bookings, site visits, and documents.
      </p>

      <div className="mt-6">
        <LoginForm onSuccess={handleSuccess} />
      </div>

      <p className="mt-6 text-center text-xs text-neutral-600">
        New to Coxora Estates?{" "}
        <Link
          to="/signup"
          state={{ from }}
          className="font-semibold text-bronze hover:underline"
        >
          Create a customer account
        </Link>
      </p>
    </div>
  );
}
