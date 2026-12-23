import { useMemo } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import Button from "../common/Button";
import Input from "../common/Input";
import useAuth from "../../hooks/useAuth";
import { applyBackendErrorsToForm } from "../../utils/validation";
import { signupSchema } from "../../validations/authSchema";

const getPasswordStrength = (password = "") => {
  let score = 0;
  if (password.length >= 6) score += 1;
  if (password.length >= 10) score += 1;
  if (/[A-Z]/.test(password)) score += 1;
  if (/[a-z]/.test(password)) score += 1;
  if (/[0-9]/.test(password)) score += 1;
  if (/[^A-Za-z0-9]/.test(password)) score += 1;
  if (score <= 2) return { label: "Weak", color: "bg-red-500", pct: 35 };
  if (score <= 4) return { label: "Good", color: "bg-amber-500", pct: 70 };
  return { label: "Strong", color: "bg-emerald-600", pct: 100 };
};

export default function SignupForm({ onSuccess, onNavigateAway }) {
  const { register: registerUser } = useAuth();

  const {
    register,
    handleSubmit,
    watch,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(signupSchema),
    mode: "onBlur",
    reValidateMode: "onChange",
    defaultValues: { consentAccepted: false },
  });

  const passwordValue = watch("password", "");
  const strength = useMemo(
    () => getPasswordStrength(passwordValue),
    [passwordValue]
  );

  const onSubmit = async (values) => {
    try {
      const user = await registerUser(values);
      toast.success(
        "Your account has been created successfully. Welcome to Coxora Estates!"
      );
      if (onSuccess) {
        await onSuccess(user);
      }
    } catch (err) {
      applyBackendErrorsToForm(err, setError);
      toast.error(err.message);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
      <Input
        label="Full Name"
        required
        autoComplete="name"
        placeholder="Aarav Sharma"
        {...register("fullName")}
        error={errors.fullName?.message}
      />
      <Input
        label="Email Address"
        type="email"
        required
        autoComplete="email"
        placeholder="you@example.com"
        {...register("email")}
        error={errors.email?.message}
      />
      <Input
        label="Mobile Number"
        type="tel"
        inputMode="tel"
        required
        autoComplete="tel"
        {...register("mobile")}
        error={errors.mobile?.message}
        placeholder="+91 9876543210"
      />

      <div>
        <Input
          label="Password (Min 6 characters)"
          type="password"
          required
          autoComplete="new-password"
          {...register("password")}
          error={errors.password?.message}
        />
        {passwordValue && (
          <div className="mt-2">
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-beige">
              <div
                className={`h-full transition-all ${strength.color}`}
                style={{ width: `${strength.pct}%` }}
              />
            </div>
            <p className="mt-1 text-[11px] text-neutral-500">
              Password strength: <strong>{strength.label}</strong> (require
              uppercase, lowercase, number, and symbol; 10+ characters recommended)
            </p>
          </div>
        )}
      </div>

      <Input
        label="Confirm Password"
        type="password"
        required
        autoComplete="new-password"
        {...register("confirmPassword")}
        error={errors.confirmPassword?.message}
      />

      <label className="flex items-start gap-2.5 text-xs text-neutral-700">
        <input
          type="checkbox"
          {...register("consentAccepted")}
          aria-invalid={errors.consentAccepted ? "true" : "false"}
          className="mt-0.5 h-4 w-4 accent-gold"
        />
        <span>
          I accept the{" "}
          <Link
            to="/terms"
            onClick={() => onNavigateAway?.()}
            className="font-semibold text-bronze underline"
          >
            Terms & Conditions
          </Link>{" "}
          and{" "}
          <Link
            to="/privacy-policy"
            onClick={() => onNavigateAway?.()}
            className="font-semibold text-bronze underline"
          >
            Privacy Policy
          </Link>
          .
        </span>
      </label>
      {errors.consentAccepted && (
        <p role="alert" className="text-xs text-red-600">
          {errors.consentAccepted.message}
        </p>
      )}

      <Button type="submit" loading={isSubmitting} className="w-full">
        Create Account
      </Button>
    </form>
  );
}
