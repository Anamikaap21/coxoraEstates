import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center bg-ivory px-4 text-center">
      <p className="font-heading text-6xl font-bold text-gold">404</p>
      <h1 className="mt-3 font-heading text-3xl font-bold text-charcoal">
        Page Not Found
      </h1>
      <p className="mt-2 max-w-md text-sm text-neutral-600">
        The property or page you are looking for does not exist or has been relocated.
      </p>
      <div className="mt-6 flex gap-3">
        <Link
          to="/"
          className="rounded-lg bg-gold px-5 py-2.5 text-sm font-semibold text-charcoal"
        >
          Back to Home
        </Link>
        <Link
          to="/properties"
          className="rounded-lg border border-charcoal px-5 py-2.5 text-sm font-semibold text-charcoal"
        >
          Browse Properties
        </Link>
      </div>
    </div>
  );
}
