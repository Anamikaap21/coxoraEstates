import { useCallback, useEffect, useRef, useState } from "react";
import { useParams } from "react-router-dom";
import { Trash2, UploadCloud } from "lucide-react";
import toast from "react-hot-toast";
import Button from "../../../components/common/Button";
import Loader from "../../../components/common/Loader";
import ImageUploader from "../../../components/forms/ImageUploader";
import PropertyForm from "../../../components/forms/PropertyForm";
import { getAdminCategories } from "../../../services/categoryService";
import {
  deletePropertyFloorPlan,
  deletePropertyImage,
  getAdminPropertyById,
  reorderPropertyImages,
  replacePropertyImage,
  updateProperty,
  updatePropertyImageMeta,
  uploadPropertyFloorPlan,
  uploadPropertyImages,
} from "../../../services/propertyService";
import { resolveMediaUrl } from "../../../utils/constants";

export default function EditProperty() {
  const { id } = useParams();
  const floorPlanInputRef = useRef(null);
  const [property, setProperty] = useState(null);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [floorPlanUploading, setFloorPlanUploading] = useState(false);

  const loadData = useCallback(() => {
    setLoading(true);
    Promise.all([getAdminPropertyById(id), getAdminCategories()])
      .then(([prop, cats]) => {
        setProperty(prop);
        setCategories(cats);
      })
      .catch((err) => toast.error(err.message))
      .finally(() => setLoading(false));
  }, [id]);

  useEffect(() => {
    document.title = "Edit Property | Coxora Admin";
    loadData();
  }, [loadData]);

  const handleUpdate = async (values) => {
    try {
      setSaving(true);
      const updated = await updateProperty(id, values);
      setProperty(updated);
      toast.success("Property updated successfully");
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleUploadFiles = async (files, meta = {}) => {
    const formData = new FormData();
    files.forEach((f) => formData.append("images", f));
    if (meta.roomTag) formData.append("roomTag", meta.roomTag);
    if (meta.isRepresentative !== undefined) {
      formData.append("isRepresentative", String(meta.isRepresentative));
    }
    try {
      setUploading(true);
      setProgress(0);
      const updated = await uploadPropertyImages(id, formData, setProgress);
      setProperty(updated);
      toast.success(`${files.length} photo(s) uploaded`);
    } catch (err) {
      toast.error(err.message);
      throw err;
    } finally {
      setUploading(false);
      setProgress(0);
    }
  };

  const handleSetCover = async (imageId) => {
    try {
      const updated = await reorderPropertyImages(id, { coverImageId: imageId });
      setProperty(updated);
      toast.success("Cover image updated");
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleReorder = async (orderedIds) => {
    try {
      const updated = await reorderPropertyImages(id, { orderedIds });
      setProperty(updated);
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleDeleteImage = async (imageId) => {
    try {
      const updated = await deletePropertyImage(id, imageId);
      setProperty(updated);
      toast.success("Image deleted");
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleUpdateImageMeta = async (imageId, meta) => {
    try {
      const updated = await updatePropertyImageMeta(id, imageId, meta);
      setProperty(updated);
      toast.success("Image details saved");
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleReplaceImage = async (imageId, file) => {
    const formData = new FormData();
    formData.append("image", file);
    try {
      setUploading(true);
      const updated = await replacePropertyImage(id, imageId, formData);
      setProperty(updated);
      toast.success("Image replaced");
    } catch (err) {
      toast.error(err.message);
    } finally {
      setUploading(false);
    }
  };

  const handleUploadFloorPlan = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (!["image/jpeg", "image/jpg", "image/png", "image/webp"].includes(file.type)) {
      toast.error("Floor plan must be JPG, PNG, or WEBP.");
      return;
    }
    const formData = new FormData();
    formData.append("floorPlan", file);
    formData.append("caption", `${property.title} Floor Plan`);
    try {
      setFloorPlanUploading(true);
      const updated = await uploadPropertyFloorPlan(id, formData);
      setProperty(updated);
      toast.success("Floor plan uploaded");
    } catch (err) {
      toast.error(err.message);
    } finally {
      setFloorPlanUploading(false);
    }
  };

  const handleDeleteFloorPlan = async () => {
    try {
      const updated = await deletePropertyFloorPlan(id);
      setProperty(updated);
      toast.success("Floor plan removed");
    } catch (err) {
      toast.error(err.message);
    }
  };

  if (loading) return <Loader label="Loading property editor..." />;
  if (!property) return <p className="text-sm">Property not found.</p>;

  return (
    <div className="space-y-8">
      <div>
        <span className="font-mono text-xs font-semibold text-bronze">
          {property.propertyCode}
        </span>
        <h1 className="font-heading text-2xl font-bold text-charcoal">
          Edit Property: {property.title}
        </h1>
        <p className="mt-1 text-xs text-neutral-500">
          All changes save independently to this property record only.
        </p>
      </div>

      <div className="rounded-2xl border border-beige bg-white p-6">
        <h2 className="mb-4 font-heading text-xl font-semibold text-charcoal">
          Property Photos (Gallery, Cover, Room Tags & Replacement)
        </h2>
        <ImageUploader
          existingImages={property.images || []}
          onUploadFiles={handleUploadFiles}
          onSetCover={handleSetCover}
          onReorder={handleReorder}
          onDeleteImage={handleDeleteImage}
          onUpdateImageMeta={handleUpdateImageMeta}
          onReplaceImage={handleReplaceImage}
          uploading={uploading}
          progress={progress}
        />
      </div>

      <div className="rounded-2xl border border-beige bg-white p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-heading text-xl font-semibold text-charcoal">
              Floor Plan
            </h2>
            <p className="text-xs text-neutral-500">
              Upload or replace this property's floor plan image independently.
            </p>
          </div>
          <div className="flex gap-2">
            <Button
              type="button"
              variant="dark"
              size="sm"
              loading={floorPlanUploading}
              onClick={() => floorPlanInputRef.current?.click()}
            >
              <UploadCloud className="h-4 w-4" />{" "}
              {property.floorPlan?.url ? "Replace Floor Plan" : "Upload Floor Plan"}
            </Button>
            {property.floorPlan?.url && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleDeleteFloorPlan}
              >
                <Trash2 className="h-4 w-4 text-red-600" /> Remove
              </Button>
            )}
          </div>
          <input
            ref={floorPlanInputRef}
            type="file"
            accept="image/jpeg,image/jpg,image/png,image/webp"
            className="hidden"
            onChange={handleUploadFloorPlan}
          />
        </div>

        {property.floorPlan?.url ? (
          <img
            src={resolveMediaUrl(property.floorPlan.url)}
            alt="Uploaded floor plan"
            className="max-h-72 w-full rounded-xl border border-beige bg-ivory object-contain p-2"
          />
        ) : (
          <div className="rounded-xl border border-dashed border-beige bg-ivory/70 p-8 text-center text-xs text-neutral-500">
            No floor plan uploaded yet.
          </div>
        )}
      </div>

      <PropertyForm
        initialData={property}
        categories={categories}
        onSubmit={handleUpdate}
        submitting={saving}
        submitLabel="Save Property Changes"
      />
    </div>
  );
}
