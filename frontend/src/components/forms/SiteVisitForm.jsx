import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import toast from "react-hot-toast";
import useAuth from "../../hooks/useAuth";
import { createSiteVisit } from "../../services/siteVisitService";
import {
  applyBackendErrorsToForm,
  getTodayIndiaISO,
} from "../../utils/validation";
import { siteVisitSchema } from "../../validations/enquirySchema";
import Button from "../common/Button";
import { CallUsLink, WhatsAppContactLink } from "../common/ContactLinks";
import Input from "../common/Input";

const TIME_SLOTS = [
  "10:00 AM - 11:00 AM",
  "11:30 AM - 12:30 PM",
  "02:00 PM - 03:00 PM",
  "04:00 PM - 05:00 PM",
  "05:30 PM - 06:30 PM",
];

export default function SiteVisitForm({ propertyId, onSuccess }) {
  const { user } = useAuth();
  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(siteVisitSchema),
    mode: "onBlur",
    reValidateMode: "onChange",
    defaultValues: {
      visitorName: user?.fullName || "",
      visitorEmail: user?.email || "",
      visitorMobile: user?.mobile || "",
      preferredDate: "",
      preferredTime: TIME_SLOTS[0],
      message: "",
    },
  });

  const onSubmit = async (values) => {
    try {
      const visit = await createSiteVisit({
        ...values,
        propertyId,
      });
      toast.success(`Site visit request ${visit.visitCode} submitted!`);
      reset();
      onSuccess?.(visit);
    } catch (err) {
      applyBackendErrorsToForm(err, setError);
      toast.error(err.message);
    }
  };

  const today = getTodayIndiaISO();

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
      <Input
        label="Full Name"
        required
        {...register("visitorName")}
        error={errors.visitorName?.message}
      />
      <div className="grid gap-4 sm:grid-cols-2">
        <Input
          label="Email"
          type="email"
          required
          {...register("visitorEmail")}
          error={errors.visitorEmail?.message}
        />
        <Input
          label="Mobile Number"
          type="tel"
          inputMode="tel"
          required
          {...register("visitorMobile")}
          error={errors.visitorMobile?.message}
        />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Input
          label="Preferred Date"
          type="date"
          min={today}
          required
          {...register("preferredDate")}
          error={errors.preferredDate?.message}
        />
        <div>
          <label className="cx-label">Preferred Time Slot *</label>
          <select {...register("preferredTime")} className="cx-input">
            {TIME_SLOTS.map((slot) => (
              <option key={slot} value={slot}>
                {slot}
              </option>
            ))}
          </select>
        </div>
      </div>
      <div>
        <label className="cx-label">Message (Optional)</label>
        <textarea
          rows={2}
          {...register("message")}
          className="cx-input"
          placeholder="Any specific questions for the walkthrough?"
        />
      </div>
      <Button type="submit" loading={isSubmitting} className="w-full">
        Request Site Visit
      </Button>
      <div className="flex flex-wrap items-center justify-center gap-4 border-t border-beige pt-3 text-xs text-neutral-600">
        <WhatsAppContactLink
          iconClassName="h-4 w-4 text-[#25D366]"
          className="font-semibold text-charcoal hover:text-[#1EBE5D]"
        />
        <CallUsLink
          label="Call Us"
          iconClassName="h-3.5 w-3.5 text-gold-dark"
          className="font-semibold text-bronze hover:text-charcoal"
        />
      </div>
    </form>
  );
}
