import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import toast from "react-hot-toast";
import useAuth from "../../hooks/useAuth";
import { createSellRequest } from "../../services/sellRequestService";
import { applyBackendErrorsToForm } from "../../utils/validation";
import { sellRequestSchema } from "../../validations/sellRequestSchema";
import Button from "../common/Button";
import Input from "../common/Input";

const ALLOWED_IMAGE_TYPES = [
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
];
const MAX_IMAGE_BYTES = 8 * 1024 * 1024;

export default function SellPropertyForm({ categories = [], onCreated }) {
  const { user } = useAuth();
  const [images, setImages] = useState([]);
  const [imageError, setImageError] = useState("");

  const {
    register,
    handleSubmit,
    setValue,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(sellRequestSchema),
    mode: "onBlur",
    reValidateMode: "onChange",
    defaultValues: {
      ownerName: user?.fullName || "",
      email: user?.email || "",
      mobile: user?.mobile || "",
      propertyTitle: "",
      category: categories[0]?._id || "",
      listingPurpose: "sale",
      fullAddress: "",
      city: "",
      locality: "",
      propertyArea: "",
      areaUnit: "sq.ft",
      expectedPrice: "",
      description: "",
      ownershipDetails: "",
      message: "",
      consentAccepted: false,
    },
  });

  useEffect(() => {
    if (categories.length > 0) {
      setValue("category", categories[0]._id);
    }
  }, [categories, setValue]);

  const handleImageChange = (e) => {
    const selected = Array.from(e.target.files || []);
    if (selected.length > 10) {
      setImageError("You may upload at most 10 property photographs.");
      setImages([]);
      return;
    }
    for (const file of selected) {
      if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
        setImageError("Only JPG, PNG, and WEBP image files are supported.");
        setImages([]);
        return;
      }
      if (file.size > MAX_IMAGE_BYTES) {
        setImageError(`"${file.name}" exceeds the 8 MB image size limit.`);
        setImages([]);
        return;
      }
    }
    setImageError("");
    setImages(selected);
  };

  const onSubmit = async (values) => {
    if (imageError) return;
    const formData = new FormData();
    Object.entries(values).forEach(([k, v]) => {
      formData.append(k, String(v));
    });
    images.forEach((file) => formData.append("images", file));

    try {
      const created = await createSellRequest(formData);
      toast.success(
        `Sell request ${created.sellRequestCode} submitted! You can upload ownership documents next.`
      );
      onCreated?.(created);
    } catch (err) {
      applyBackendErrorsToForm(err, setError);
      toast.error(err.message);
    }
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      className="space-y-5 rounded-2xl border border-beige bg-white p-6 shadow-sm"
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <Input
          label="Owner Full Name"
          required
          {...register("ownerName")}
          error={errors.ownerName?.message}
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
          placeholder="+91 9876543210"
          {...register("mobile")}
          error={errors.mobile?.message}
        />
        <div>
          <label htmlFor="sell-category" className="cx-label">
            Property Category <span className="text-red-600">*</span>
          </label>
          <select
            id="sell-category"
            aria-invalid={errors.category ? "true" : "false"}
            {...register("category")}
            className={`cx-input ${
              errors.category ? "border-red-500 focus:border-red-500" : ""
            }`}
          >
            <option value="">Select Category</option>
            {categories.map((cat) => (
              <option key={cat._id} value={cat._id}>
                {cat.name}
              </option>
            ))}
          </select>
          {errors.category && (
            <p role="alert" className="mt-1 text-xs text-red-600">
              {errors.category.message}
            </p>
          )}
        </div>

        <div className="sm:col-span-2">
          <Input
            label="Property Title"
            required
            placeholder="e.g. 4 BHK Garden Villa in Jubilee Hills"
            {...register("propertyTitle")}
            error={errors.propertyTitle?.message}
          />
        </div>

        <Input
          label="City"
          required
          {...register("city")}
          error={errors.city?.message}
        />
        <Input
          label="Locality"
          required
          {...register("locality")}
          error={errors.locality?.message}
        />
        <div className="sm:col-span-2">
          <Input
            label="Complete Property Address"
            required
            {...register("fullAddress")}
            error={errors.fullAddress?.message}
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <Input
            label="Property Area"
            type="number"
            min="1"
            step="any"
            required
            {...register("propertyArea")}
            error={errors.propertyArea?.message}
          />
          <div>
            <label htmlFor="sell-area-unit" className="cx-label">
              Unit
            </label>
            <select
              id="sell-area-unit"
              {...register("areaUnit")}
              className="cx-input"
            >
              <option value="sq.ft">sq.ft</option>
              <option value="sq.yd">sq.yd</option>
              <option value="sq.m">sq.m</option>
              <option value="acres">acres</option>
              <option value="hectares">hectares</option>
            </select>
          </div>
        </div>

        <Input
          label="Expected Price (₹)"
          type="number"
          min="1"
          required
          {...register("expectedPrice")}
          error={errors.expectedPrice?.message}
        />
      </div>

      <div>
        <label htmlFor="sell-description" className="cx-label">
          Property Description <span className="text-red-600">*</span>
        </label>
        <textarea
          id="sell-description"
          rows={3}
          aria-invalid={errors.description ? "true" : "false"}
          {...register("description")}
          className={`cx-input ${
            errors.description ? "border-red-500 focus:border-red-500" : ""
          }`}
          placeholder="Describe configuration, condition, facing, floor, and key highlights"
        />
        {errors.description && (
          <p role="alert" className="mt-1 text-xs text-red-600">
            {errors.description.message}
          </p>
        )}
      </div>

      <div>
        <label htmlFor="sell-ownership" className="cx-label">
          Ownership & Title Details <span className="text-red-600">*</span>
        </label>
        <textarea
          id="sell-ownership"
          rows={2}
          aria-invalid={errors.ownershipDetails ? "true" : "false"}
          {...register("ownershipDetails")}
          className={`cx-input ${
            errors.ownershipDetails
              ? "border-red-500 focus:border-red-500"
              : ""
          }`}
          placeholder="Sole/joint ownership, freehold/leasehold, mortgage status"
        />
        {errors.ownershipDetails && (
          <p role="alert" className="mt-1 text-xs text-red-600">
            {errors.ownershipDetails.message}
          </p>
        )}
      </div>

      <div>
        <label htmlFor="sell-images" className="cx-label">
          Property Photographs (Optional, up to 10)
        </label>
        <input
          id="sell-images"
          type="file"
          multiple
          accept="image/jpeg,image/jpg,image/png,image/webp"
          onChange={handleImageChange}
          aria-invalid={imageError ? "true" : "false"}
          className={`cx-input ${imageError ? "border-red-500" : ""}`}
        />
        {imageError && (
          <p role="alert" className="mt-1 text-xs text-red-600">
            {imageError}
          </p>
        )}
      </div>

      <div>
        <label htmlFor="sell-notes" className="cx-label">
          Additional Notes
        </label>
        <textarea
          id="sell-notes"
          rows={2}
          {...register("message")}
          className="cx-input"
        />
        {errors.message && (
          <p role="alert" className="mt-1 text-xs text-red-600">
            {errors.message.message}
          </p>
        )}
      </div>

      <div>
        <label className="flex items-start gap-2.5 text-xs text-neutral-700">
          <input
            type="checkbox"
            {...register("consentAccepted")}
            aria-invalid={errors.consentAccepted ? "true" : "false"}
            className="mt-0.5 h-4 w-4 accent-gold"
          />
          <span>
            I understand that submitting this request does not publish the
            property automatically; Coxora Estates will verify ownership and
            conduct an inspection prior to listing approval.
          </span>
        </label>
        {errors.consentAccepted && (
          <p role="alert" className="mt-1 text-xs text-red-600">
            {errors.consentAccepted.message}
          </p>
        )}
      </div>

      <Button type="submit" size="lg" loading={isSubmitting}>
        Submit Property Selling Request
      </Button>
    </form>
  );
}
