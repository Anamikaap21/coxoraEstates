import { useEffect, useState } from "react";
import { Outlet } from "react-router-dom";
import { Mail, X } from "lucide-react";
import toast from "react-hot-toast";
import AuthModal from "../components/auth/AuthModal";
import Footer from "../components/website/Footer";
import Navbar from "../components/website/Navbar";
import WhatsAppButton from "../components/website/WhatsAppButton";
import useAuth from "../hooks/useAuth";
import { resendVerification } from "../services/authService";

export default function PublicLayout() {
  const { user, isAuthenticated, isAdmin } = useAuth();
  const [dismissed, setDismissed] = useState(false);
  const [resending, setResending] = useState(false);

  useEffect(() => {
    setDismissed(false);
  }, [user?._id, user?.isEmailVerified]);

  const showVerifyReminder =
    Boolean(isAuthenticated && !isAdmin && user && !user.isEmailVerified && !dismissed);

  const handleResend = async () => {
    if (!user?.email) return;
    try {
      setResending(true);
      await resendVerification(user.email);
      toast.success("Verification link dispatched if SMTP is configured.");
    } catch (err) {
      toast.error(err.message);
    } finally {
      setResending(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-ivory text-charcoal">
      <Navbar />
      {showVerifyReminder && (
        <div
          role="status"
          className="border-b border-gold/35 bg-amber-50/90 px-4 py-2 text-xs text-charcoal"
        >
          <div className="cx-container flex flex-wrap items-center justify-between gap-2">
            <p className="flex items-center gap-2">
              <Mail className="h-3.5 w-3.5 shrink-0 text-bronze" />
              <span>
                Your email address (<strong>{user.email}</strong>) is pending
                verification. You can continue exploring properties while you
                verify.
              </span>
            </p>
            <div className="flex items-center gap-3">
              <button
                type="button"
                disabled={resending}
                onClick={handleResend}
                className="font-semibold text-bronze underline hover:text-charcoal disabled:opacity-60"
              >
                {resending ? "Sending..." : "Resend verification link"}
              </button>
              <button
                type="button"
                onClick={() => setDismissed(true)}
                aria-label="Dismiss verification reminder"
                className="rounded p-0.5 text-neutral-500 hover:text-charcoal"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
      <WhatsAppButton />
      <AuthModal />
    </div>
  );
}
