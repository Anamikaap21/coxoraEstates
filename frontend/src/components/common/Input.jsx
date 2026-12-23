import { forwardRef, useState } from "react";
import { AlertCircle, Eye, EyeOff } from "lucide-react";

const Input = forwardRef(function Input(
  {
    label,
    error,
    helperText,
    type = "text",
    className = "",
    id,
    prefix,
    ...props
  },
  ref
) {
  const [showPassword, setShowPassword] = useState(false);
  const isPassword = type === "password";
  const effectiveType = isPassword && showPassword ? "text" : type;
  const inputId = id || props.name || label?.toLowerCase().replace(/[^a-z0-9]+/g, "-");
  const errorId = error && inputId ? `${inputId}-error` : undefined;
  const helpId = !error && helperText && inputId ? `${inputId}-help` : undefined;

  return (
    <div className="w-full">
      {label && (
        <label htmlFor={inputId} className="cx-label">
          {label}
          {props.required && (
            <span className="ml-1 text-red-600" aria-hidden="true">
              *
            </span>
          )}
        </label>
      )}
      <div className="relative flex items-center">
        {prefix && (
          <span className="inline-flex h-[42px] shrink-0 items-center rounded-l-lg border border-r-0 border-beige bg-ivory px-3 text-xs font-semibold text-bronze">
            {prefix}
          </span>
        )}
        <input
          ref={ref}
          id={inputId}
          type={effectiveType}
          aria-invalid={error ? "true" : "false"}
          aria-describedby={errorId || helpId}
          className={`cx-input ${prefix ? "rounded-l-none" : ""} ${
            isPassword ? "pr-10" : error ? "pr-9" : ""
          } ${
            error
              ? "border-red-500 focus:border-red-500 focus:ring-red-200"
              : ""
          } ${className}`}
          {...props}
        />
        {isPassword && (
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-500 hover:text-charcoal"
            aria-label={showPassword ? "Hide password" : "Show password"}
          >
            {showPassword ? (
              <EyeOff className="h-4 w-4" />
            ) : (
              <Eye className="h-4 w-4" />
            )}
          </button>
        )}
        {!isPassword && error && (
          <AlertCircle
            className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-red-500"
            aria-hidden="true"
          />
        )}
      </div>
      {error && (
        <p
          id={errorId}
          role="alert"
          className="mt-1 flex items-center gap-1 text-xs text-red-600"
        >
          {error}
        </p>
      )}
      {!error && helperText && (
        <p id={helpId} className="mt-1 text-xs text-neutral-500">
          {helperText}
        </p>
      )}
    </div>
  );
});

export default Input;
