import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import toast from "react-hot-toast";
import Button from "../../components/common/Button";
import Input from "../../components/common/Input";
import { resetPassword } from "../../services/authService";
import { applyBackendErrorsToForm } from "../../utils/validation";
import { resetPasswordSchema } from "../../validations/authSchema";

export default function ResetPassword() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token") || "";
  const isAdminPortal = searchParams.get("portal") === "admin";
  const loginPath = isAdminPortal ? "/admin/login" : "/login";
  const forgotPath = isAdminPortal ? "/forgot-password?portal=admin" : "/forgot-password";
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(resetPasswordSchema),
    mode: "onBlur",
    reValidateMode: "onChange",
  });

  const onSubmit = async (values) => {
    if (!token) {
      toast.error("Missing reset token in URL.");
      return;
    }
    try {
      await resetPassword({
        token,
        password: values.password,
        confirmPassword: values.confirmPassword,
      });
      toast.success("Password reset successfully! Please log in.");
      navigate(loginPath, { replace: true });
    } catch (err) {
      applyBackendErrorsToForm(err, setError);
      toast.error(err.message);
    }
  };

  if (!token) {
    return (
      <div className="text-center">
        <h1 className="font-heading text-xl font-bold text-charcoal">
          Invalid Reset Link
        </h1>
        <p className="mt-2 text-sm text-neutral-600">
          This password reset link is missing a valid token. Please request a new reset email.
        </p>
        <Link
          to={forgotPath}
          className="mt-5 inline-block rounded-lg bg-gold px-5 py-2.5 text-sm font-semibold text-charcoal"
        >
          Request New Link
        </Link>
      </div>
    );
  }

  return (
    <div>
      <h1 className="font-heading text-2xl font-bold text-charcoal">
        Set New Password
      </h1>
      <p className="mt-1 text-sm text-neutral-600">
        Choose a password of at least 6 characters.
      </p>

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="mt-6 space-y-4">
        <Input
          label="New Password (Min 6 characters)"
          type="password"
          required
          {...register("password")}
          error={errors.password?.message}
        />
        <Input
          label="Confirm New Password"
          type="password"
          required
          {...register("confirmPassword")}
          error={errors.confirmPassword?.message}
        />
        <Button type="submit" loading={isSubmitting} className="w-full">
          Update Password
        </Button>
      </form>
    </div>
  );
}
