import { Link, useLocation, useNavigate } from "react-router-dom";
import SignupForm from "../../components/auth/SignupForm";
import { sanitizeReturnUrl } from "../../context/AuthContext";

export default function Signup() {
  const navigate = useNavigate();
  const location = useLocation();
  const from = sanitizeReturnUrl(location.state?.from, "/");

  const handleSuccess = () => {
    navigate(from, { replace: true });
  };

  return (
    <div>
      <h1 className="font-heading text-2xl font-bold text-charcoal">
        Create Your Account
      </h1>
      <p className="mt-1 text-sm text-neutral-600">
        Join Coxora Estates to book properties, schedule visits, and manage
        documents.
      </p>

      <div className="mt-6">
        <SignupForm onSuccess={handleSuccess} />
      </div>

      <p className="mt-6 text-center text-xs text-neutral-600">
        Already have an account?{" "}
        <Link
          to="/login"
          state={{ from }}
          className="font-semibold text-bronze hover:underline"
        >
          Sign In
        </Link>
      </p>
    </div>
  );
}
