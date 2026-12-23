import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { CheckCircle2, XCircle } from "lucide-react";
import Loader from "../../components/common/Loader";
import { verifyEmail } from "../../services/authService";

export default function VerifyEmail() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token");
  const [status, setStatus] = useState("loading");
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (!token) {
      setStatus("error");
      setMessage("Verification token is missing from the link.");
      return;
    }

    verifyEmail(token)
      .then(() => {
        setStatus("success");
        setMessage("Your email address has been verified successfully.");
      })
      .catch((err) => {
        setStatus("error");
        setMessage(err.message || "Verification failed or token expired.");
      });
  }, [token]);

  if (status === "loading") {
    return <Loader label="Verifying your email address..." />;
  }

  return (
    <div className="text-center">
      {status === "success" ? (
        <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-600" />
      ) : (
        <XCircle className="mx-auto h-12 w-12 text-red-600" />
      )}
      <h1 className="mt-4 font-heading text-2xl font-bold text-charcoal">
        {status === "success" ? "Email Verified" : "Verification Issue"}
      </h1>
      <p className="mt-2 text-sm text-neutral-600">{message}</p>
      <Link
        to="/login"
        className="mt-6 inline-block rounded-lg bg-gold px-5 py-2.5 text-sm font-semibold text-charcoal"
      >
        Continue to Login
      </Link>
    </div>
  );
}
