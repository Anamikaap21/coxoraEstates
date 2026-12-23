import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Link, useSearchParams } from "react-router-dom";
import { MailCheck } from "lucide-react";
import toast from "react-hot-toast";
import Button from "../../components/common/Button";
import Input from "../../components/common/Input";
import { forgotPassword } from "../../services/authService";
import { applyBackendErrorsToForm } from "../../utils/validation";
import { forgotPasswordSchema } from "../../validations/authSchema";

export default function ForgotPassword() {
  const [searchParams] = useSearchParams();
  const isAdminPortal = searchParams.get("portal") === "admin";
  const backLoginPath = isAdminPortal ? "/admin/login" : "/login";
  const [submitted, setSubmitted] = useState(false);
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(forgotPasswordSchema),
    mode: "onBlur",
    reValidateMode: "onChange",
  });

  const onSubmit = async (values) => {
    try {
      await forgotPassword(values.email);
      setSubmitted(true);
    } catch (err) {
      applyBackendErrorsToForm(err, setError);
      toast.error(err.message);
    }
  };

  if (submitted) {
    return (
      <div className="text-center">
        <MailCheck className="mx-auto h-12 w-12 text-gold-dark" />
        <h1 className="mt-4 font-heading text-2xl font-bold text-charcoal">
          Check Your Email
        </h1>
        <p className="mt-2 text-sm text-neutral-600">
          If an account with that email address exists, we have sent password reset instructions. The link expires in 30 minutes.
        </p>
        <Link
          to={backLoginPath}
          className="mt-6 inline-block rounded-lg bg-gold px-5 py-2.5 text-sm font-semibold text-charcoal"
        >
          Return to Login
        </Link>
      </div>
    );
  }

  return (
    <div>
      <h1 className="font-heading text-2xl font-bold text-charcoal">
        Forgot Password
      </h1>
      <p className="mt-1 text-sm text-neutral-600">
        Enter your registered email address to receive a secure password reset link.
      </p>

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="mt-6 space-y-4">
        <Input
          label="Registered Email Address"
          type="email"
          required
          {...register("email")}
          error={errors.email?.message}
        />
        <Button type="submit" loading={isSubmitting} className="w-full">
          Send Reset Instructions
        </Button>
      </form>

      <p className="mt-6 text-center text-xs text-neutral-600">
        Remembered your password?{" "}
        <Link to={backLoginPath} className="font-semibold text-bronze hover:underline">
          Back to Sign In
        </Link>
      </p>
    </div>
  );
}
