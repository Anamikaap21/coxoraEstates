import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { CheckCircle2 } from "lucide-react";
import toast from "react-hot-toast";
import { createEnquiry } from "../../services/enquiryService";
import { applyBackendErrorsToForm } from "../../utils/validation";
import { enquirySchema } from "../../validations/enquirySchema";
import Button from "../common/Button";
import Input from "../common/Input";

export default function EnquiryForm({
  propertyId = null,
  defaultType = "general",
}) {
  const [submittedCode, setSubmittedCode] = useState("");
  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(enquirySchema),
    mode: "onBlur",
    reValidateMode: "onChange",
    defaultValues: {
      fullName: "",
      email: "",
      mobile: "",
      enquiryType: propertyId ? "property_specific" : defaultType,
      preferredLocation: "",
      budgetRange: "",
      message: "",
      consentAccepted: false,
    },
  });

  const onSubmit = async (values) => {
    try {
      const res = await createEnquiry({
        ...values,
        propertyId: propertyId || undefined,
      });
      setSubmittedCode(res.enquiryCode);
      toast.success("Enquiry submitted successfully!");
      reset();
    } catch (err) {
      applyBackendErrorsToForm(err, setError);
      toast.error(err.message);
    }
  };

  if (submittedCode) {
    return (
      <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-6 text-center">
        <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-700" />
        <h3 className="mt-3 font-heading text-xl font-semibold text-charcoal">
          Enquiry Received ({submittedCode})
        </h3>
        <p className="mt-2 text-sm text-neutral-700">
          Thank you for reaching out to Coxora Estates. Our property advisory team will contact you shortly.
        </p>
        <Button
          variant="outline"
          size="sm"
          className="mt-4"
          onClick={() => setSubmittedCode("")}
        >
          Send Another Enquiry
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <Input
          label="Full Name"
          required
          {...register("fullName")}
          error={errors.fullName?.message}
        />
        <Input
          label="Email Address"
          type="email"
          required
          {...register("email")}
          error={errors.email?.message}
        />
        <Input
          label="Mobile Number"
          type="tel"
          inputMode="tel"
          required
          {...register("mobile")}
          error={errors.mobile?.message}
        />
        <div>
          <label className="cx-label">Enquiry Type *</label>
          <select {...register("enquiryType")} className="cx-input">
            <option value="buy_property">Buy Property</option>
            <option value="sell_property">Sell Property</option>
            <option value="rent_property">Rent Property</option>
            <option value="property_specific">Property Specific Enquiry</option>
            <option value="general">General Enquiry</option>
          </select>
        </div>
        <Input
          label="Preferred Location"
          {...register("preferredLocation")}
          placeholder="City or sector"
        />
        <Input
          label="Budget Range"
          {...register("budgetRange")}
          placeholder="e.g. ₹1.5 Cr - ₹3 Cr"
        />
      </div>

      <div>
        <label htmlFor="enquiry-message" className="cx-label">
          Message <span className="text-red-600">*</span>
        </label>
        <textarea
          id="enquiry-message"
          rows={4}
          aria-invalid={errors.message ? "true" : "false"}
          {...register("message")}
          className={`cx-input ${errors.message ? "border-red-500 focus:border-red-500" : ""}`}
          placeholder="Tell us about your property requirements..."
        />
        {errors.message && (
          <p role="alert" className="mt-1 text-xs text-red-600">
            {errors.message.message}
          </p>
        )}
      </div>

      <label className="flex items-start gap-2.5 text-xs text-neutral-700">
        <input
          type="checkbox"
          {...register("consentAccepted")}
          className="mt-0.5 h-4 w-4 accent-gold"
        />
        <span>
          I consent to Coxora Estates contacting me regarding this enquiry in accordance with the Privacy Policy.
        </span>
      </label>
      {errors.consentAccepted && (
        <p className="text-xs text-red-600">{errors.consentAccepted.message}</p>
      )}

      <Button type="submit" loading={isSubmitting} className="w-full sm:w-auto">
        Submit Enquiry
      </Button>
    </form>
  );
}
