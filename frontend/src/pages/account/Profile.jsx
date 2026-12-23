import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import toast from "react-hot-toast";
import {
  AlertTriangle,
  Calendar,
  CheckCircle2,
  Mail,
  MapPin,
  Pencil,
  Phone,
  User,
  X,
} from "lucide-react";
import AccountPageHeader from "../../components/account/AccountPageHeader";
import Button from "../../components/common/Button";
import Input from "../../components/common/Input";
import useAuth from "../../hooks/useAuth";
import { resendVerification } from "../../services/authService";
import { updateProfile } from "../../services/customerService";
import { formatDate } from "../../utils/formatDate";
import { applyBackendErrorsToForm } from "../../utils/validation";
import { profileUpdateSchema } from "../../validations/authSchema";

const buildFormState = (user) => ({
  fullName: user?.fullName || "",
  mobile: user?.mobile || "",
  alternateMobile: user?.alternateMobile || "",
  address: user?.address || "",
  city: user?.city || "",
  state: user?.state || "",
  pinCode: user?.pinCode || "",
  occupation: user?.occupation || "",
});

export default function Profile() {
  const { user, setUser } = useAuth();
  const [editing, setEditing] = useState(false);
  const [resending, setResending] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(profileUpdateSchema),
    mode: "onBlur",
    reValidateMode: "onChange",
    defaultValues: buildFormState(user),
  });

  const handleStartEdit = () => {
    reset(buildFormState(user));
    setEditing(true);
  };

  const handleCancelEdit = () => {
    reset(buildFormState(user));
    setEditing(false);
  };

  const onSubmit = async (values) => {
    try {
      const updated = await updateProfile(values);
      setUser(updated);
      setEditing(false);
      toast.success("Profile updated successfully");
    } catch (err) {
      applyBackendErrorsToForm(err, setError);
      toast.error(err.message);
    }
  };

  const handleResendVerification = async () => {
    try {
      setResending(true);
      await resendVerification(user.email);
      toast.success("Verification email dispatched if SMTP is configured.");
    } catch (err) {
      toast.error(err.message);
    } finally {
      setResending(false);
    }
  };

  return (
    <div>
      <AccountPageHeader
        title="My Profile"
        subtitle="Manage your personal contact information and verification status."
        breadcrumbLabel="Profile"
        action={
          !editing ? (
            <Button size="sm" onClick={handleStartEdit}>
              <Pencil className="mr-1.5 h-3.5 w-3.5" /> Edit Profile
            </Button>
          ) : null
        }
      />

      <div className="cx-container py-10">
        <div className="mx-auto max-w-4xl space-y-6">
          {/* Profile Identity Card */}
          <div className="flex flex-col justify-between gap-5 rounded-2xl border border-beige bg-white p-6 shadow-sm sm:flex-row sm:items-center">
            <div className="flex items-center gap-4">
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full border-2 border-gold/50 bg-charcoal text-gold-light">
                {user?.avatarUrl ? (
                  <img
                    src={user.avatarUrl}
                    alt={user.fullName}
                    className="h-full w-full rounded-full object-cover"
                  />
                ) : (
                  <User className="h-7 w-7" />
                )}
              </div>
              <div>
                <h2 className="font-heading text-xl font-bold text-charcoal">
                  {user?.fullName}
                </h2>
                <p className="flex items-center gap-1.5 text-sm text-neutral-600">
                  <Mail className="h-3.5 w-3.5 text-gold-dark" />
                  {user?.email}
                </p>
                <div className="mt-2 flex flex-wrap items-center gap-3 text-xs">
                  {user?.isEmailVerified ? (
                    <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 font-semibold text-emerald-700">
                      <CheckCircle2 className="h-3.5 w-3.5" /> Email Verified
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 font-semibold text-amber-800">
                      <AlertTriangle className="h-3.5 w-3.5" /> Verification
                      Pending
                    </span>
                  )}
                  {user?.createdAt && (
                    <span className="inline-flex items-center gap-1 text-neutral-500">
                      <Calendar className="h-3.5 w-3.5 text-gold-dark" />
                      Member since {formatDate(user.createdAt)}
                    </span>
                  )}
                </div>
              </div>
            </div>

            {!user?.isEmailVerified && (
              <Button
                size="sm"
                variant="outline"
                loading={resending}
                onClick={handleResendVerification}
              >
                Resend Verification Email
              </Button>
            )}
          </div>

          {/* Profile Details / Edit Form */}
          {!editing ? (
            <div className="rounded-2xl border border-beige bg-white p-6 shadow-sm">
              <div className="mb-5 flex items-center justify-between border-b border-beige pb-3">
                <h3 className="font-heading text-lg font-semibold text-charcoal">
                  Personal & Contact Details
                </h3>
                <button
                  type="button"
                  onClick={handleStartEdit}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-bronze hover:underline"
                >
                  <Pencil className="h-3.5 w-3.5" /> Edit
                </button>
              </div>

              <dl className="grid gap-5 text-sm sm:grid-cols-2">
                <div>
                  <dt className="text-xs font-medium uppercase tracking-wider text-neutral-500">
                    Full Name
                  </dt>
                  <dd className="mt-1 font-medium text-charcoal">
                    {user?.fullName || "—"}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-medium uppercase tracking-wider text-neutral-500">
                    Mobile Number
                  </dt>
                  <dd className="mt-1 flex items-center gap-1.5 font-medium text-charcoal">
                    <Phone className="h-3.5 w-3.5 text-gold-dark" />
                    {user?.mobile || "—"}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-medium uppercase tracking-wider text-neutral-500">
                    Alternate Mobile
                  </dt>
                  <dd className="mt-1 font-medium text-charcoal">
                    {user?.alternateMobile || "Not provided"}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-medium uppercase tracking-wider text-neutral-500">
                    Occupation
                  </dt>
                  <dd className="mt-1 font-medium text-charcoal">
                    {user?.occupation || "Not provided"}
                  </dd>
                </div>
                <div className="sm:col-span-2">
                  <dt className="text-xs font-medium uppercase tracking-wider text-neutral-500">
                    Residential Address
                  </dt>
                  <dd className="mt-1 flex items-start gap-1.5 font-medium text-charcoal">
                    <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-gold-dark" />
                    <span>
                      {[user?.address, user?.city, user?.state, user?.pinCode]
                        .filter(Boolean)
                        .join(", ") || "Not provided"}
                    </span>
                  </dd>
                </div>
              </dl>
            </div>
          ) : (
            <form
              onSubmit={handleSubmit(onSubmit)}
              noValidate
              className="space-y-5 rounded-2xl border border-gold/40 bg-white p-6 shadow-sm"
            >
              <div className="flex items-center justify-between border-b border-beige pb-3">
                <h3 className="font-heading text-lg font-semibold text-charcoal">
                  Edit Contact Details
                </h3>
                <button
                  type="button"
                  onClick={handleCancelEdit}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-neutral-500 hover:text-charcoal"
                >
                  <X className="h-4 w-4" /> Cancel
                </button>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <Input
                  label="Full Name"
                  required
                  {...register("fullName")}
                  error={errors.fullName?.message}
                />
                <Input
                  label="Mobile Number"
                  type="tel"
                  inputMode="tel"
                  required
                  placeholder="+91 9876543210"
                  {...register("mobile")}
                  error={errors.mobile?.message}
                />
                <Input
                  label="Alternate Mobile (Optional)"
                  type="tel"
                  inputMode="tel"
                  placeholder="+91 9876543210"
                  {...register("alternateMobile")}
                  error={errors.alternateMobile?.message}
                />
                <Input
                  label="Occupation"
                  {...register("occupation")}
                  error={errors.occupation?.message}
                />
                <div className="sm:col-span-2">
                  <Input
                    label="Residential Address"
                    {...register("address")}
                    error={errors.address?.message}
                  />
                </div>
                <Input
                  label="City"
                  {...register("city")}
                  error={errors.city?.message}
                />
                <Input
                  label="State"
                  {...register("state")}
                  error={errors.state?.message}
                />
                <Input
                  label="PIN Code"
                  inputMode="numeric"
                  placeholder="6-digit PIN"
                  {...register("pinCode")}
                  error={errors.pinCode?.message}
                />
              </div>

              <div className="flex flex-wrap gap-3 border-t border-beige pt-4">
                <Button type="submit" loading={isSubmitting}>
                  Save Changes
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleCancelEdit}
                  disabled={isSubmitting}
                >
                  Cancel
                </Button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
