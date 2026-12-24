import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Plus, Trash2 } from "lucide-react";
import {
  AVAILABILITY_STATUSES,
  COMMON_AMENITIES,
  CONSTRUCTION_OPTIONS,
  FURNISHING_OPTIONS,
  PUBLICATION_STATUSES,
  ROOM_TAG_OPTIONS,
  SPECIFICATION_STATUS_OPTIONS,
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
  const [roomDetails, setRoomDetails] = useState([]);
  const [technicalSpecifications, setTechnicalSpecifications] = useState([]);
  const [extraSpecItemsText, setExtraSpecItemsText] = useState("");
  const [extraSpecNote, setExtraSpecNote] = useState("");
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
      listingPurpose: "unassigned",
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
      specificationsStatus: "pending_confirmation",
      specificationsSourceNote: "",
      isDetailsComplete: false,
      isPreviewListing: true,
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
        listingPurpose: initialData.listingPurpose || "unassigned",
        bedrooms: initialData.bedrooms ?? "",
        bathrooms: initialData.bathrooms ?? "",
        balconies: initialData.balconies ?? "",
        floorNumber: initialData.floorNumber ?? "",
        totalFloors: initialData.totalFloors ?? "",
        specificationsStatus: initialData.specificationsStatus || "pending_confirmation",
        specificationsSourceNote: initialData.specificationsSourceNote || "",
        isDetailsComplete: Boolean(initialData.isDetailsComplete),
        isPreviewListing: Boolean(initialData.isPreviewListing),
        amenities: initialData.amenities || [],
      });
      setRoomDetails(
        (initialData.roomDetails || []).map((r) => ({
          key: r.key || "other",
          title: r.title || "",
          description: r.description || "",
          statusNote: r.statusNote || "",
          isRepresentative: Boolean(r.isRepresentative),
        }))
      );
      setTechnicalSpecifications(
        (initialData.technicalSpecifications || []).map((s) => ({
          key: s.key || "",
          title: s.title || "",
          items: Array.isArray(s.items) ? s.items : [],
          note: s.note || "",
        }))
      );
      setExtraSpecItemsText((initialData.extraSpecifications?.items || []).join("\n"));
      setExtraSpecNote(initialData.extraSpecifications?.note || "");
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

  const addRoom = () => {
    setRoomDetails((prev) => [
      ...prev,
      { key: "other", title: "", description: "", statusNote: "", isRepresentative: false },
    ]);
  };

  const updateRoom = (idx, field, value) => {
    setRoomDetails((prev) =>
      prev.map((room, i) => (i === idx ? { ...room, [field]: value } : room))
    );
  };

  const removeRoom = (idx) => {
    setRoomDetails((prev) => prev.filter((_, i) => i !== idx));
  };

  const addSpecSection = () => {
    setTechnicalSpecifications((prev) => [
      ...prev,
      { key: `section_${Date.now()}`, title: "", items: [], note: "" },
    ]);
  };

  const updateSpecSection = (idx, field, value) => {
    setTechnicalSpecifications((prev) =>
      prev.map((sec, i) => (i === idx ? { ...sec, [field]: value } : sec))
    );
  };

  const removeSpecSection = (idx) => {
    setTechnicalSpecifications((prev) => prev.filter((_, i) => i !== idx));
  };

  return (
    <form
      onSubmit={handleSubmit((data) => {
        const cleanData = { ...data };
        delete cleanData.builderName;
        delete cleanData.projectName;
        const cleanedRooms = roomDetails
          .filter((r) => r.title.trim().length > 0)
          .map((r) => ({
            key: r.key || "other",
            title: r.title.trim(),
            description: r.description.trim(),
            statusNote: r.statusNote.trim(),
            isRepresentative: Boolean(r.isRepresentative),
          }));
        const cleanedSpecs = technicalSpecifications
          .filter((s) => s.title.trim().length > 0)
          .map((s) => ({
            key: s.key || "",
            title: s.title.trim(),
            items: (s.items || []).map((line) => line.trim()).filter(Boolean),
            note: (s.note || "").trim(),
          }));
        const extraItems = extraSpecItemsText
          .split("\n")
          .map((line) => line.trim())
          .filter(Boolean);

        return onSubmit({
          ...cleanData,
          amenities: selectedAmenities,
          roomDetails: cleanedRooms,
          technicalSpecifications: cleanedSpecs,
          extraSpecifications: {
            items: extraItems,
            note: extraSpecNote.trim(),
          },
        });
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
              placeholder="e.g. Home 1"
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
            <label className="cx-label">Listing Purpose</label>
            <select {...register("listingPurpose")} className="cx-input">
              <option value="unassigned">Pending / Unassigned</option>
              <option value="sale">For Sale</option>
              <option value="rent">For Rent / Lease</option>
            </select>
            {errors.listingPurpose && (
              <p className="mt-1 text-xs text-red-600">{errors.listingPurpose.message}</p>
            )}
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="prop-short-desc" className="cx-label">
              Short Summary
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
              Full Description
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
          {listingPurpose === "rent" ? (
            <>
              <Input
                label="Monthly Rent (₹)"
                type="number"
                min="0"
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
          ) : (
            <Input
              label={
                listingPurpose === "unassigned"
                  ? "Selling Price (₹) — leave 0 for Price on Request"
                  : "Selling Price (₹)"
              }
              type="number"
              min="0"
              {...register("price")}
              error={errors.price?.message}
            />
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
          <Input label="City" {...register("city")} error={errors.city?.message} />
          <Input label="State" {...register("state")} error={errors.state?.message} />
          <Input label="Locality" {...register("locality")} error={errors.locality?.message} />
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
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-heading text-lg font-semibold text-charcoal">
              Room-wise Details
            </h3>
            <p className="text-xs text-neutral-500">
              Add descriptions for Living Room, Bedroom, Kitchen, Bathroom, Balcony, Entrance Corridor, etc. Images link automatically by room tag.
            </p>
          </div>
          <Button type="button" variant="outline" size="sm" onClick={addRoom}>
            <Plus className="h-4 w-4" /> Add Room
          </Button>
        </div>

        <div className="space-y-4">
          {roomDetails.map((room, idx) => (
            <div
              key={idx}
              className="rounded-xl border border-beige bg-ivory/50 p-4 space-y-3"
            >
              <div className="grid gap-3 sm:grid-cols-3">
                <div>
                  <label className="cx-label">Room Type</label>
                  <select
                    value={room.key}
                    onChange={(e) => updateRoom(idx, "key", e.target.value)}
                    className="cx-input"
                  >
                    {ROOM_TAG_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="sm:col-span-2 flex items-end gap-2">
                  <div className="flex-1">
                    <label className="cx-label">Display Title</label>
                    <input
                      type="text"
                      value={room.title}
                      onChange={(e) => updateRoom(idx, "title", e.target.value)}
                      placeholder="e.g. Living Room"
                      className="cx-input"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => removeRoom(idx)}
                    className="mb-0.5 rounded-lg border border-beige p-2.5 text-red-600 hover:bg-red-50"
                    title="Remove room"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
              <div>
                <label className="cx-label">Room Description</label>
                <textarea
                  rows={2}
                  value={room.description}
                  onChange={(e) => updateRoom(idx, "description", e.target.value)}
                  className="cx-input"
                />
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="cx-label">Status Note (optional)</label>
                  <input
                    type="text"
                    value={room.statusNote}
                    onChange={(e) => updateRoom(idx, "statusNote", e.target.value)}
                    placeholder="e.g. Representative image pending update"
                    className="cx-input"
                  />
                </div>
                <label className="flex items-center gap-2 pt-6 text-xs font-medium text-charcoal">
                  <input
                    type="checkbox"
                    checked={Boolean(room.isRepresentative)}
                    onChange={(e) =>
                      updateRoom(idx, "isRepresentative", e.target.checked)
                    }
                    className="h-4 w-4 accent-gold"
                  />
                  Mark room image as representative
                </label>
              </div>
            </div>
          ))}
          {roomDetails.length === 0 && (
            <p className="text-xs text-neutral-500">
              No room-wise entries yet. Click "Add Room" to describe individual spaces.
            </p>
          )}
        </div>
      </div>

      <div className="rounded-2xl border border-beige bg-white p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-heading text-lg font-semibold text-charcoal">
              Technical & Brochure Specifications
            </h3>
            <p className="text-xs text-neutral-500">
              Manage structured sections independently for this property. One item per line.
            </p>
          </div>
          <Button type="button" variant="outline" size="sm" onClick={addSpecSection}>
            <Plus className="h-4 w-4" /> Add Section
          </Button>
        </div>

        <div className="mb-5 grid gap-4 sm:grid-cols-2">
          <div>
            <label className="cx-label">Specifications Status</label>
            <select {...register("specificationsStatus")} className="cx-input">
              {SPECIFICATION_STATUS_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
          <Input
            label="Source / Confirmation Note"
            {...register("specificationsSourceNote")}
            placeholder="e.g. Pending confirmation from brochure"
          />
        </div>

        <div className="space-y-4">
          {technicalSpecifications.map((sec, idx) => (
            <div
              key={idx}
              className="rounded-xl border border-beige bg-ivory/50 p-4 space-y-3"
            >
              <div className="flex items-end gap-2">
                <div className="flex-1">
                  <label className="cx-label">Section Title</label>
                  <input
                    type="text"
                    value={sec.title}
                    onChange={(e) => updateSpecSection(idx, "title", e.target.value)}
                    placeholder="e.g. Kitchen, Electrical, Structure"
                    className="cx-input"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => removeSpecSection(idx)}
                  className="mb-0.5 rounded-lg border border-beige p-2.5 text-red-600 hover:bg-red-50"
                  title="Remove section"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
              <div>
                <label className="cx-label">Specification Points (one per line)</label>
                <textarea
                  rows={3}
                  value={(sec.items || []).join("\n")}
                  onChange={(e) =>
                    updateSpecSection(idx, "items", e.target.value.split("\n"))
                  }
                  className="cx-input text-xs"
                />
              </div>
              <input
                type="text"
                value={sec.note || ""}
                onChange={(e) => updateSpecSection(idx, "note", e.target.value)}
                placeholder="Optional section note"
                className="cx-input text-xs"
              />
            </div>
          ))}
        </div>

        <div className="mt-6 rounded-xl border border-gold/40 bg-ivory/70 p-4 space-y-3">
          <h4 className="font-heading text-base font-semibold text-charcoal">
            Extra Specifications (Separate / Optional Upgrades)
          </h4>
          <div>
            <label className="cx-label">Items (one per line)</label>
            <textarea
              rows={4}
              value={extraSpecItemsText}
              onChange={(e) => setExtraSpecItemsText(e.target.value)}
              className="cx-input text-xs"
              placeholder="e.g. Fully modular kitchen woodwork with designer laminates"
            />
          </div>
          <div>
            <label className="cx-label">Extra Specifications Note</label>
            <textarea
              rows={2}
              value={extraSpecNote}
              onChange={(e) => setExtraSpecNote(e.target.value)}
              className="cx-input text-xs"
            />
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-beige bg-white p-6">
        <h3 className="mb-4 font-heading text-lg font-semibold text-charcoal">
          Publication & Availability Controls
        </h3>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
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
            <input type="checkbox" {...register("isPreviewListing")} className="h-4 w-4 accent-gold" />
            Preview Listing (Disable Booking)
          </label>
          <label className="flex items-center gap-2 pt-2 text-sm font-medium text-charcoal">
            <input type="checkbox" {...register("isDetailsComplete")} className="h-4 w-4 accent-gold" />
            All Details Verified & Complete
          </label>
          <label className="flex items-center gap-2 pt-2 text-sm font-medium text-charcoal">
            <input type="checkbox" {...register("isFeatured")} className="h-4 w-4 accent-gold" />
            Featured Property
          </label>
          <label className="flex items-center gap-2 pt-2 text-sm font-medium text-charcoal">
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
