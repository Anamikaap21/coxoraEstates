import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import toast from "react-hot-toast";
import Button from "../../components/common/Button";
import Input from "../../components/common/Input";
import useAdminAuth from "../../hooks/useAdminAuth";
import { changeAdminPassword } from "../../services/authService";
import { updateAdminProfile } from "../../services/customerService";
import { applyBackendErrorsToForm } from "../../utils/validation";
import {
  changePasswordSchema,
  profileUpdateSchema,
} from "../../validations/authSchema";

export default function AdminProfile() {
  const { user, setUser } = useAdminAuth();

  const {
    register: registerProfile,
    handleSubmit: handleProfileSubmit,
    reset: resetProfile,
    setError: setProfileError,
    formState: { errors: profileErrors, isSubmitting: savingProfile },
  } = useForm({
    resolver: zodResolver(profileUpdateSchema),
    mode: "onBlur",
    reValidateMode: "onChange",
    defaultValues: {
      fullName: user?.fullName || "",
      mobile: user?.mobile || "",
      alternateMobile: user?.alternateMobile || "",
      address: user?.address || "",
      city: user?.city || "",
      state: user?.state || "",
      pinCode: user?.pinCode || "",
      occupation: user?.occupation || "",
    },
  });

  useEffect(() => {
    if (user) {
      resetProfile({
        fullName: user.fullName || "",
        mobile: user.mobile || "",
        alternateMobile: user.alternateMobile || "",
        address: user.address || "",
        city: user.city || "",
        state: user.state || "",
        pinCode: user.pinCode || "",
        occupation: user.occupation || "",
      });
    }
  }, [user, resetProfile]);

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

  const handleSaveProfile = async (values) => {
    try {
      const updated = await updateAdminProfile(values);
      setUser(updated);
      toast.success("Administrator profile updated");
    } catch (err) {
      applyBackendErrorsToForm(err, setProfileError);
      toast.error(err.message);
    }
  };

  const handleUpdatePassword = async (values) => {
    try {
      await changeAdminPassword(values);
      toast.success("Password updated successfully");
      reset();
    } catch (err) {
      applyBackendErrorsToForm(err, setError);
      toast.error(err.message);
    }
  };

  return (
    <div className="max-w-3xl space-y-10">
      <div className="space-y-6">
        <div>
          <h1 className="font-heading text-2xl font-bold text-charcoal">
            Administrator Profile
          </h1>
          <p className="text-sm text-neutral-600">
            Update your administrator contact details and credentials.
          </p>
        </div>

        <form
          onSubmit={handleProfileSubmit(handleSaveProfile)}
          noValidate
          className="space-y-4 rounded-2xl border border-beige bg-white p-6"
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Full Name"
              required
              {...registerProfile("fullName")}
              error={profileErrors.fullName?.message}
            />
            <Input
              label="Mobile Number"
              type="tel"
              inputMode="tel"
              required
              placeholder="+91 9876543210"
              {...registerProfile("mobile")}
              error={profileErrors.mobile?.message}
            />
            <Input
              label="Alternate Mobile (Optional)"
              type="tel"
              inputMode="tel"
              {...registerProfile("alternateMobile")}
              error={profileErrors.alternateMobile?.message}
            />
            <Input
              label="Role / Designation"
              {...registerProfile("occupation")}
              error={profileErrors.occupation?.message}
            />
            <div className="sm:col-span-2">
              <Input
                label="Office / Contact Address"
                {...registerProfile("address")}
                error={profileErrors.address?.message}
              />
            </div>
            <Input
              label="City"
              {...registerProfile("city")}
              error={profileErrors.city?.message}
            />
            <Input
              label="State"
              {...registerProfile("state")}
              error={profileErrors.state?.message}
            />
            <Input
              label="PIN Code"
              inputMode="numeric"
              placeholder="6-digit PIN"
              {...registerProfile("pinCode")}
              error={profileErrors.pinCode?.message}
            />
          </div>

          <Button type="submit" loading={savingProfile}>
            Save Profile Changes
          </Button>
        </form>
      </div>

      <div className="max-w-lg space-y-4">
        <div>
          <h2 className="font-heading text-xl font-bold text-charcoal">
            Change Password
          </h2>
          <p className="text-sm text-neutral-600">
            Updating your password invalidates older active sessions.
          </p>
        </div>

        <form
          onSubmit={handleSubmit(handleUpdatePassword)}
          noValidate
          className="space-y-4 rounded-2xl border border-beige bg-white p-6"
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
  );
}
