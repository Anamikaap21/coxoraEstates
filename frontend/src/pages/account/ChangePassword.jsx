import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import toast from "react-hot-toast";
import AccountPageHeader from "../../components/account/AccountPageHeader";
import Button from "../../components/common/Button";
import Input from "../../components/common/Input";
import { changePassword } from "../../services/authService";
import { applyBackendErrorsToForm } from "../../utils/validation";
import { changePasswordSchema } from "../../validations/authSchema";

export default function ChangePassword() {
  useEffect(() => {
    document.title = "Change Password | Coxora Estates";
  }, []);

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(changePasswordSchema),
    mode: "onBlur",
    reValidateMode: "onChange",
  });

  const onSubmit = async (values) => {
    try {
      await changePassword(values);
      toast.success("Password updated successfully");
      reset();
    } catch (err) {
      applyBackendErrorsToForm(err, setError);
      toast.error(err.message);
    }
  };

  return (
    <div>
      <AccountPageHeader
        title="Change Password"
        subtitle="Updating your password invalidates all older active sessions."
        breadcrumbLabel="Change Password"
      />

      <div className="cx-container py-10">
        <div className="mx-auto max-w-lg">
          <form
            onSubmit={handleSubmit(onSubmit)}
            noValidate
            className="space-y-4 rounded-2xl border border-beige bg-white p-6 shadow-sm"
          >
            <Input
              label="Current Password"
              type="password"
              required
              {...register("currentPassword")}
              error={errors.currentPassword?.message}
            />
            <Input
              label="New Password (Min 6 characters)"
              type="password"
              required
              {...register("newPassword")}
              error={errors.newPassword?.message}
            />
            <Input
              label="Confirm New Password"
              type="password"
              required
              {...register("confirmPassword")}
              error={errors.confirmPassword?.message}
            />
            <Button type="submit" loading={isSubmitting}>
              Update Password
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}
