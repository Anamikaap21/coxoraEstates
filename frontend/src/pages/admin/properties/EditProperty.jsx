import { useCallback, useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import toast from "react-hot-toast";
import Loader from "../../../components/common/Loader";
import ImageUploader from "../../../components/forms/ImageUploader";
import PropertyForm from "../../../components/forms/PropertyForm";
import { getAdminCategories } from "../../../services/categoryService";
import {
  deletePropertyImage,
  getAdminPropertyById,
  reorderPropertyImages,
  updateProperty,
  uploadPropertyImages,
} from "../../../services/propertyService";

export default function EditProperty() {
  const { id } = useParams();
  const [property, setProperty] = useState(null);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);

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

  const handleUploadFiles = async (files) => {
    const formData = new FormData();
    files.forEach((f) => formData.append("images", f));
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
      </div>

      <div className="rounded-2xl border border-beige bg-white p-6">
        <h2 className="mb-4 font-heading text-xl font-semibold text-charcoal">
          Property Photos (Gallery, Desktop & Camera)
        </h2>
        <ImageUploader
          existingImages={property.images || []}
          onUploadFiles={handleUploadFiles}
          onSetCover={handleSetCover}
          onReorder={handleReorder}
          onDeleteImage={handleDeleteImage}
          uploading={uploading}
          progress={progress}
        />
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
