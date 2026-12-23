import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import Button from "../common/Button";
import Input from "../common/Input";
import useAuth from "../../hooks/useAuth";
import { applyBackendErrorsToForm } from "../../utils/validation";
import { loginSchema } from "../../validations/authSchema";

export default function LoginForm({
  onSuccess,
  onSwitchToSignup,
  onNavigateAway,
}) {
  const { login } = useAuth();

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(loginSchema),
    mode: "onBlur",
    reValidateMode: "onChange",
  });

  const onSubmit = async (values) => {
    try {
      const user = await login(values);
      toast.success(`Welcome back, ${user.fullName}`);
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
        label="Email Address"
        type="email"
        required
        autoComplete="email"
        placeholder="you@example.com"
        {...register("email")}
        error={errors.email?.message}
      />
      <Input
        label="Password"
        type="password"
        required
        autoComplete="current-password"
        placeholder="Enter your password"
        {...register("password")}
        error={errors.password?.message}
      />

      <div className="flex items-center justify-between text-xs">
        <Link
          to="/forgot-password"
          onClick={() => onNavigateAway?.()}
          className="font-semibold text-bronze hover:underline"
        >
          Forgot password?
        </Link>
        {onSwitchToSignup && (
          <button
            type="button"
            onClick={onSwitchToSignup}
            className="font-semibold text-charcoal hover:text-bronze"
          >
            Create an account
          </button>
        )}
      </div>

      <Button type="submit" loading={isSubmitting} className="w-full">
        Sign In
      </Button>
    </form>
  );
}
