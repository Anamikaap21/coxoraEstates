import { Link, Outlet, useLocation } from "react-router-dom";
import { motion, useReducedMotion } from "framer-motion";
import { ShieldCheck } from "lucide-react";
import logoImg from "../assets/images/logo.jpg";

const AUTH_BACKGROUNDS = {
  "/login": {
    image: "/images/backgrounds/bg-login-interior.webp",
    heading: "Welcome Back to Curated Living",
    caption:
      "Access your property bookings, private encrypted documents, scheduled visits, and shortlisted residences.",
    isBrightTheme: true,
  },
  "/signup": {
    image: "/images/backgrounds/bg-signup-villa.webp",
    heading: "Begin Your Direct Real Estate Journey",
    caption:
      "Create an account to reserve viewings, submit selling requests, and manage verified transactions with Coxora Estates.",
    isBrightTheme: true,
  },
  "/admin/login": {
    image: "/images/backgrounds/bg-admin-login-bright.webp",
    heading: "Coxora Estates Operations Console",
    caption:
      "Authorized management workspace for inventory curation, document verification, bookings, and portfolio analytics.",
    isBrightTheme: true,
  },
  "/forgot-password": {
    image: "/images/backgrounds/bg-forgot-password-arch.webp",
    heading: "Secure Account Recovery",
    caption:
      "Encrypted single-use verification links keep your Coxora Estates profile protected.",
    isBrightTheme: true,
  },
};

export default function AuthLayout() {
  const { pathname } = useLocation();
  const shouldReduceMotion = useReducedMotion();
  const visual =
    AUTH_BACKGROUNDS[pathname] || AUTH_BACKGROUNDS["/forgot-password"];

  return (
    <div className="grid min-h-screen bg-ivory lg:grid-cols-12">
      <div className="relative hidden flex-col justify-between overflow-hidden bg-ivory p-10 text-charcoal lg:col-span-6 lg:flex">
        <motion.img
          key={visual.image}
          src={visual.image}
          alt={visual.heading}
          initial={shouldReduceMotion ? false : { scale: 1.03 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
          className="absolute inset-0 h-full w-full object-cover opacity-100"
        />

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-ivory/85 via-ivory/40 to-transparent"
        />
        <div
          aria-hidden="true"
          className="cx-bottom-ivory-scrim pointer-events-none absolute inset-0"
        />

        <Link to="/" className="relative z-10 inline-flex w-fit items-center gap-3">
          <img
            src={logoImg}
            alt="Coxora Estates"
            className="h-12 w-12 rounded-full border-2 border-gold object-cover shadow-md"
          />
          <div>
            <span className="block font-heading text-xl font-bold text-charcoal">
              Coxora Estates
            </span>
            <span className="block text-[10px] font-semibold uppercase tracking-[0.22em] text-bronze">
              Direct Luxury Real Estate
            </span>
          </div>
        </Link>

        <div className="relative z-10 max-w-lg">
          <span className="inline-flex items-center gap-2 rounded-full border border-gold/50 bg-white/95 px-3.5 py-1 text-[11px] font-semibold uppercase tracking-widest text-bronze shadow-sm">
            <ShieldCheck className="h-3.5 w-3.5 text-gold-dark" /> Verified
            Platform
          </span>
          <h2 className="mt-4 font-heading text-3xl font-bold leading-snug text-charcoal xl:text-4xl">
            {visual.heading}
          </h2>
          <div className="mt-3 h-0.5 w-16 bg-gold" />
          <p className="mt-3 text-sm font-medium leading-relaxed text-neutral-800">
            {visual.caption}
          </p>
        </div>
      </div>

      <div className="flex flex-col justify-between px-4 py-10 sm:px-8 lg:col-span-6">
        <div className="mx-auto my-auto w-full max-w-md">
          <Link
            to="/"
            className="mb-8 flex flex-col items-center text-center lg:hidden"
          >
            <img
              src={logoImg}
              alt="Coxora Estates"
              className="h-16 w-16 rounded-full border-2 border-gold object-cover shadow-md"
            />
            <span className="mt-3 font-heading text-2xl font-bold text-charcoal">
              Coxora Estates
            </span>
          </Link>

          <div className="min-w-0 rounded-2xl border border-beige bg-white p-5 shadow-luxury sm:p-8">
            <Outlet />
          </div>
        </div>

        <p className="mt-8 text-center text-xs text-neutral-500">
          &copy; {new Date().getFullYear()} Coxora Estates. Direct, verified real
          estate.
        </p>
      </div>
    </div>
  );
}
