import { useRef } from "react";
import { useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { X, ShieldCheck } from "lucide-react";
import useAuth from "../../hooks/useAuth";
import useModalBehavior from "../../hooks/useModalBehavior";
import { sanitizeReturnUrl } from "../../context/AuthContext";
import LoginForm from "./LoginForm";
import SignupForm from "./SignupForm";

export default function AuthModal() {
  const {
    authModal,
    closeAuthModal,
    switchAuthModalMode,
    consumeAuthSuccess,
  } = useAuth();
  const navigate = useNavigate();
  const dialogRef = useRef(null);

  const { isOpen, mode, subtitle } = authModal;

  useModalBehavior({
    isOpen,
    onClose: closeAuthModal,
    containerRef: dialogRef,
  });

  const handleSuccess = async (authedUser) => {
    const returnTo = await consumeAuthSuccess(authedUser);
    if (["admin", "super_admin"].includes(authedUser?.role)) {
      navigate("/admin/dashboard", { replace: true });
      return;
    }
    if (returnTo) {
      navigate(sanitizeReturnUrl(returnTo, "/"), { replace: false });
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-charcoal/75 p-2.5 backdrop-blur-sm sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-label={mode === "signup" ? "Create Customer Account" : "Sign In"}
          onClick={closeAuthModal}
        >
          <motion.div
            ref={dialogRef}
            tabIndex={-1}
            data-modal-content="true"
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="cx-modal-panel relative flex w-full max-w-2xl min-h-0 flex-col overflow-hidden rounded-2xl border border-gold/25 bg-white shadow-luxury focus:outline-none md:flex-row"
          >
            {/* Left Luxury Architectural Panel */}
            <div className="relative hidden overflow-hidden bg-ivory p-6 text-charcoal md:flex md:w-[42%] md:shrink-0 md:flex-col md:justify-between">
              <img
                src="/images/backgrounds/bg-login-interior.webp"
                alt="Coxora Estates luxury living interior"
                className="absolute inset-0 h-full w-full object-cover opacity-100"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 h-56 bg-gradient-to-b from-ivory/95 via-ivory/80 to-transparent"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-ivory/95 via-ivory/65 to-transparent"
              />
              <div className="relative z-10">
                <span className="font-heading text-lg font-bold text-charcoal">
                  COXORA <span className="text-bronze">ESTATES</span>
                </span>
                <p className="mt-3 font-heading text-xl font-semibold leading-snug text-charcoal">
                  Curated Residences, Direct Guidance.
                </p>
                <p className="mt-2 text-xs font-medium leading-relaxed text-neutral-800">
                  Save preferred properties, track booking verification, and
                  coordinate private site visits directly with our advisory team.
                </p>
              </div>

              <div className="relative z-10 mt-6 flex items-center gap-2 text-[11px] font-semibold text-charcoal">
                <ShieldCheck className="h-4 w-4 shrink-0 text-gold-dark" />
                <span>Private encrypted document handling &amp; direct access</span>
              </div>
            </div>

            {/* Right Form Panel (sticky header + independently scrollable form body) */}
            <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
              <div className="shrink-0 border-b border-beige bg-white px-4 pt-4 pb-3 sm:px-6 sm:pt-5 sm:pb-4 md:px-7">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h2 className="font-heading text-xl font-bold text-charcoal sm:text-2xl">
                      {mode === "signup"
                        ? "Create Your Account"
                        : "Welcome Back"}
                    </h2>
                    <p className="mt-1 text-xs text-neutral-600">
                      {subtitle ||
                        (mode === "signup"
                          ? "Join Coxora Estates to save homes, schedule visits, and manage bookings."
                          : "Sign in to your Coxora Estates customer account.")}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={closeAuthModal}
                    className="shrink-0 rounded-lg p-1.5 text-neutral-500 transition hover:bg-ivory hover:text-charcoal"
                    aria-label="Close authentication modal"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>

                {/* Mode Switch Tabs */}
                <div className="mt-4 grid grid-cols-2 rounded-xl border border-beige bg-ivory p-1 text-xs font-semibold">
                  <button
                    type="button"
                    onClick={() => switchAuthModalMode("login")}
                    className={`rounded-lg py-2 transition ${
                      mode === "login"
                        ? "bg-white text-charcoal shadow-sm"
                        : "text-neutral-500 hover:text-charcoal"
                    }`}
                  >
                    Sign In
                  </button>
                  <button
                    type="button"
                    onClick={() => switchAuthModalMode("signup")}
                    className={`rounded-lg py-2 transition ${
                      mode === "signup"
                        ? "bg-white text-charcoal shadow-sm"
                        : "text-neutral-500 hover:text-charcoal"
                    }`}
                  >
                    Sign Up
                  </button>
                </div>
              </div>

              <div
                data-modal-scroll="true"
                className="cx-modal-body min-h-0 flex-1 overflow-y-auto overflow-x-hidden px-4 py-4 sm:px-6 sm:py-5 md:px-7"
              >
                {mode === "login" ? (
                  <LoginForm
                    onSuccess={handleSuccess}
                    onSwitchToSignup={() => switchAuthModalMode("signup")}
                    onNavigateAway={closeAuthModal}
                  />
                ) : (
                  <SignupForm
                    onSuccess={handleSuccess}
                    onNavigateAway={closeAuthModal}
                  />
                )}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
