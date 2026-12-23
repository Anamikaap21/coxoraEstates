import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { ShieldCheck } from "lucide-react";
import toast from "react-hot-toast";
import Button from "../../components/common/Button";
import Input from "../../components/common/Input";
import Loader from "../../components/common/Loader";
import useAdminAuth from "../../hooks/useAdminAuth";
import { applyBackendErrorsToForm } from "../../utils/validation";
import { loginSchema } from "../../validations/authSchema";

export default function AdminLogin() {
  const { adminLogin, isAuthenticated, loading, ensureAdminSession } =
    useAdminAuth();
  const navigate = useNavigate();

  useEffect(() => {
    ensureAdminSession?.();
  }, [ensureAdminSession]);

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

  if (loading) {
    return <Loader label="Checking administrator session..." />;
  }

  if (isAuthenticated) {
    return <Navigate to="/admin/dashboard" replace />;
  }

  const onSubmit = async (values) => {
    try {
      await adminLogin(values);
      toast.success("Administrator authenticated");
      navigate("/admin/dashboard", { replace: true });
    } catch (err) {
      applyBackendErrorsToForm(err, setError);
      toast.error(err.message);
    }
  };

  return (
    <div>
      <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-charcoal px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-gold-light">
        <ShieldCheck className="h-3.5 w-3.5 text-gold" /> Authorized Personnel Only
      </div>
      <h1 className="font-heading text-2xl font-bold text-charcoal">
        Admin Portal Sign In
      </h1>
      <p className="mt-1 text-sm text-neutral-600">
        Sign in with your Coxora Estates administrator credentials.
      </p>

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="mt-6 space-y-4">
        <Input
          label="Administrator Email"
          type="email"
          required
          {...register("email")}
          error={errors.email?.message}
        />
        <Input
          label="Password"
          type="password"
          required
          {...register("password")}
          error={errors.password?.message}
        />

        <div className="flex justify-end text-xs">
          <Link
            to="/forgot-password?portal=admin"
            className="font-semibold text-bronze hover:underline"
          >
            Forgot password?
          </Link>
        </div>

        <Button
          type="submit"
          variant="dark"
          loading={isSubmitting}
          className="w-full"
        >
          Access Admin Console
        </Button>
      </form>
    </div>
  );
}
