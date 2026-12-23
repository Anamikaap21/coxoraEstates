import { Loader2 } from "lucide-react";

const VARIANT_CLASSES = {
  primary:
    "bg-gold text-charcoal hover:bg-gold-muted focus:ring-gold/40 shadow-sm",
  dark:
    "bg-charcoal text-ivory hover:bg-charcoal-light focus:ring-charcoal/30",
  outline:
    "border border-gold text-bronze bg-transparent hover:bg-gold/10 focus:ring-gold/30",
  ghost:
    "text-charcoal hover:bg-beige/60 focus:ring-beige",
  danger:
    "bg-red-700 text-white hover:bg-red-800 focus:ring-red-400/40",
};

const SIZE_CLASSES = {
  sm: "px-3 py-1.5 text-xs",
  md: "px-5 py-2.5 text-sm",
  lg: "px-7 py-3.5 text-base",
};

export default function Button({
  children,
  variant = "primary",
  size = "md",
  loading = false,
  disabled = false,
  className = "",
  type = "button",
  ...props
}) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={`inline-flex items-center justify-center gap-2 rounded-lg font-semibold transition-all duration-200 focus:outline-none focus:ring-2 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60 ${
        VARIANT_CLASSES[variant] || VARIANT_CLASSES.primary
      } ${SIZE_CLASSES[size] || SIZE_CLASSES.md} ${className}`}
      {...props}
    >
      {loading && <Loader2 className="h-4 w-4 animate-spin" />}
      {children}
    </button>
  );
}
