import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  AVAILABILITY_STATUSES,
  COMMON_AMENITIES,
  CONSTRUCTION_OPTIONS,
  FURNISHING_OPTIONS,
  PUBLICATION_STATUSES,
} from "../../utils/constants";
import { propertySchema } from "../../validations/propertySchema";
import Button from "../common/Button";
import Input from "../common/Input";

export default function PropertyForm({
  initialData = null,
  categories = [],
  onSubmit,
  submitting = false,
  submitLabel = "Save Property",
}) {
  const {
    register,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(propertySchema),
    mode: "onBlur",
    reValidateMode: "onChange",
    defaultValues: {
      title: "",
      category: categories[0]?._id || "",
      listingPurpose: "sale",
      shortDescription: "",
      description: "",
      price: 0,
      monthlyRent: 0,
      securityDeposit: 0,
      maintenanceCharges: 0,
      isNegotiable: false,
      city: "",
      state: "",
      locality: "",
      sector: "",
      fullAddress: "",
      pinCode: "",
      carpetArea: 0,
      builtUpArea: 0,
      areaUnit: "sq.ft",
      bedrooms: "",
      bathrooms: "",
      balconies: "",
      floorNumber: "",
      totalFloors: "",
      furnishingStatus: "unfurnished",
      propertyFacing: "",
      parkingAvailability: "",
      propertyAge: "",
      constructionStatus: "ready_to_move",
      leaseDuration: "",
      rentalRules: "",
      reraNumber: "",
      videoUrl: "",
      isFeatured: false,
      isPremiumProject: false,
      publicationStatus: "draft",
      availabilityStatus: "available",
      amenities: [],
    },
  });

  useEffect(() => {
    if (initialData) {
      const restInitial = { ...initialData };
      delete restInitial.builderName;
      delete restInitial.projectName;
      reset({
        ...restInitial,
        category: initialData.category?._id || initialData.category || "",
        bedrooms: initialData.bedrooms ?? "",
        bathrooms: initialData.bathrooms ?? "",
        balconies: initialData.balconies ?? "",
        floorNumber: initialData.floorNumber ?? "",
        totalFloors: initialData.totalFloors ?? "",
        amenities: initialData.amenities || [],
      });
    } else if (categories.length > 0) {
      setValue("category", categories[0]._id);
    }
  }, [initialData, categories, reset, setValue]);

  const listingPurpose = watch("listingPurpose");
  const selectedCategoryId = watch("category");
  const selectedCategory = categories.find((c) => c._id === selectedCategoryId);
  const isPlot = selectedCategory?.propertyTypeGroup === "plot";
  const isCommercial = selectedCategory?.propertyTypeGroup === "commercial";
  const selectedAmenities = watch("amenities") || [];

  const toggleAmenity = (amenity) => {
    const exists = selectedAmenities.includes(amenity);
    const next = exists
      ? selectedAmenities.filter((a) => a !== amenity)
      : [...selectedAmenities, amenity];
    setValue("amenities", next);
  };

  return (
    <form
      onSubmit={handleSubmit((data) => {
        const cleanData = { ...data };
        delete cleanData.builderName;
        delete cleanData.projectName;
        return onSubmit({ ...cleanData, amenities: selectedAmenities });
      })}
      noValidate
      className="space-y-6"
    >
      <div className="rounded-2xl border border-beige bg-white p-6">
        <h3 className="mb-4 font-heading text-lg font-semibold text-charcoal">
          Basic Listing Details
        </h3>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <Input
              label="Property Title"
              required
              {...register("title")}
              error={errors.title?.message}
              placeholder="e.g. The Aurelia Sky Penthouse — Sector 42"
            />
          </div>

          <div>
            <label className="cx-label">Category *</label>
            <select {...register("category")} className="cx-input">
              <option value="">Select Category</option>
              {categories.map((cat) => (
                <option key={cat._id} value={cat._id}>
                  {cat.name}
                </option>
              ))}
            </select>
            {errors.category && (
              <p className="mt-1 text-xs text-red-600">{errors.category.message}</p>
            )}
          </div>

          <div>
            <label className="cx-label">Listing Purpose *</label>
            <select {...register("listingPurpose")} className="cx-input">
              <option value="sale">For Sale</option>
              <option value="rent">For Rent / Lease</option>
            </select>
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="prop-short-desc" className="cx-label">
              Short Summary <span className="text-red-600">*</span>
            </label>
            <textarea
              id="prop-short-desc"
              rows={2}
              aria-invalid={errors.shortDescription ? "true" : "false"}
              {...register("shortDescription")}
              className={`cx-input ${errors.shortDescription ? "border-red-500" : ""}`}
              placeholder="Concise highlight shown on cards and previews"
            />
            {errors.shortDescription && (
              <p role="alert" className="mt-1 text-xs text-red-600">
                {errors.shortDescription.message}
              </p>
            )}
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="prop-full-desc" className="cx-label">
              Full Description <span className="text-red-600">*</span>
            </label>
            <textarea
              id="prop-full-desc"
              rows={5}
              aria-invalid={errors.description ? "true" : "false"}
              {...register("description")}
              className={`cx-input ${errors.description ? "border-red-500" : ""}`}
              placeholder="Detailed architectural, neighbourhood, and ownership description"
            />
            {errors.description && (
              <p role="alert" className="mt-1 text-xs text-red-600">
                {errors.description.message}
              </p>
            )}
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-beige bg-white p-6">
        <h3 className="mb-4 font-heading text-lg font-semibold text-charcoal">
          Pricing & Commercial Terms
        </h3>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {listingPurpose === "sale" ? (
            <Input
              label="Selling Price (₹)"
              type="number"
              min="0"
              required
              {...register("price")}
              error={errors.price?.message}
            />
          ) : (
            <>
              <Input
                label="Monthly Rent (₹)"
                type="number"
                min="0"
                required
                {...register("monthlyRent")}
                error={errors.monthlyRent?.message}
              />
              <Input
                label="Security Deposit (₹)"
                type="number"
                min="0"
                {...register("securityDeposit")}
                error={errors.securityDeposit?.message}
              />
              <Input
                label="Lease Duration"
                {...register("leaseDuration")}
                placeholder="e.g. 11 Months / 2 Years"
              />
            </>
          )}
          <Input
            label="Maintenance Charges (₹/mo)"
            type="number"
            min="0"
            {...register("maintenanceCharges")}
            error={errors.maintenanceCharges?.message}
          />
          <label className="flex items-center gap-2 pt-6 text-sm font-medium text-charcoal">
            <input type="checkbox" {...register("isNegotiable")} className="h-4 w-4 accent-gold" />
            Price Negotiable
          </label>
        </div>

        {listingPurpose === "rent" && (
          <div className="mt-4">
            <label className="cx-label">Rental Rules & Preferences</label>
            <textarea
              rows={2}
              {...register("rentalRules")}
              className="cx-input"
              placeholder="e.g. Families or corporate leases preferred; society guidelines apply"
            />
          </div>
        )}
      </div>

      <div className="rounded-2xl border border-beige bg-white p-6">
        <h3 className="mb-4 font-heading text-lg font-semibold text-charcoal">
          Location & Address
        </h3>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Input label="City" required {...register("city")} error={errors.city?.message} />
          <Input label="State" required {...register("state")} error={errors.state?.message} />
          <Input label="Locality" required {...register("locality")} error={errors.locality?.message} />
          <Input label="Sector / Micro-Market" {...register("sector")} />
          <Input
            label="PIN Code"
            inputMode="numeric"
            placeholder="6-digit PIN"
            {...register("pinCode")}
            error={errors.pinCode?.message}
          />
          <Input label="RERA Registration" {...register("reraNumber")} />
          <div className="sm:col-span-2 lg:col-span-3">
            <Input
              label="Complete Street Address"
              required
              {...register("fullAddress")}
              error={errors.fullAddress?.message}
            />
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-beige bg-white p-6">
        <h3 className="mb-4 font-heading text-lg font-semibold text-charcoal">
          Specifications & Area
        </h3>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Input
            label="Carpet Area"
            type="number"
            min="0"
            step="any"
            {...register("carpetArea")}
            error={errors.carpetArea?.message}
          />
          <Input
            label="Built-Up Area"
            type="number"
            min="0"
            step="any"
            {...register("builtUpArea")}
            error={errors.builtUpArea?.message}
          />
          <div>
            <label className="cx-label">Area Unit</label>
            <select {...register("areaUnit")} className="cx-input">
              <option value="sq.ft">sq.ft</option>
              <option value="sq.yd">sq.yd</option>
              <option value="sq.m">sq.m</option>
              <option value="acres">acres</option>
              <option value="hectares">hectares</option>
            </select>
          </div>
          <Input label="Facing" {...register("propertyFacing")} placeholder="e.g. North-East" />

          {!isPlot && !isCommercial && (
            <>
              <Input
                label="Bedrooms"
                type="number"
                min="0"
                {...register("bedrooms")}
                error={errors.bedrooms?.message}
              />
              <Input
                label="Bathrooms"
                type="number"
                min="0"
                {...register("bathrooms")}
                error={errors.bathrooms?.message}
              />
              <Input
                label="Balconies"
                type="number"
                min="0"
                {...register("balconies")}
                error={errors.balconies?.message}
              />
            </>
          )}

          {!isPlot && (
            <>
              <Input
                label="Floor Number"
                type="number"
                {...register("floorNumber")}
                error={errors.floorNumber?.message}
              />
              <Input
                label="Total Floors"
                type="number"
                min="1"
                {...register("totalFloors")}
                error={errors.totalFloors?.message}
              />
              <div>
                <label className="cx-label">Furnishing</label>
                <select {...register("furnishingStatus")} className="cx-input">
                  {FURNISHING_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
            </>
          )}

          <div>
            <label className="cx-label">Construction Status</label>
            <select {...register("constructionStatus")} className="cx-input">
              {CONSTRUCTION_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
          <Input label="Parking" {...register("parkingAvailability")} placeholder="e.g. 2 Covered" />
          <Input label="Property Age" {...register("propertyAge")} placeholder="e.g. New / 3 Years" />
          <Input
            label="Optional Video URL"
            type="url"
            {...register("videoUrl")}
            error={errors.videoUrl?.message}
            placeholder="https://..."
          />
        </div>

        <div className="mt-5">
          <p className="cx-label mb-2">Amenities</p>
          <div className="flex flex-wrap gap-2">
            {COMMON_AMENITIES.map((amenity) => {
              const active = selectedAmenities.includes(amenity);
              return (
                <button
                  key={amenity}
                  type="button"
                  onClick={() => toggleAmenity(amenity)}
                  className={`rounded-full border px-3 py-1 text-xs font-medium transition ${
                    active
                      ? "border-gold bg-gold text-charcoal"
                      : "border-beige bg-ivory text-neutral-700 hover:border-gold"
                  }`}
                >
                  {amenity}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-beige bg-white p-6">
        <h3 className="mb-4 font-heading text-lg font-semibold text-charcoal">
          Publication & Availability Controls
        </h3>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label className="cx-label">Publication Status</label>
            <select {...register("publicationStatus")} className="cx-input">
              {PUBLICATION_STATUSES.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="cx-label">Availability Status</label>
            <select {...register("availabilityStatus")} className="cx-input">
              {AVAILABILITY_STATUSES.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <label className="flex items-center gap-2 pt-6 text-sm font-medium text-charcoal">
            <input type="checkbox" {...register("isFeatured")} className="h-4 w-4 accent-gold" />
            Featured Property
          </label>
          <label className="flex items-center gap-2 pt-6 text-sm font-medium text-charcoal">
            <input type="checkbox" {...register("isPremiumProject")} className="h-4 w-4 accent-gold" />
            Premium Project Showcase
          </label>
        </div>
      </div>

      <div className="flex justify-end">
        <Button type="submit" size="lg" loading={submitting}>
          {submitLabel}
        </Button>
      </div>
    </form>
  );
}
