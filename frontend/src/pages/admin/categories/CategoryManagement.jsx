import { useCallback, useEffect, useState } from "react";
import { Edit3, Plus, Trash2 } from "lucide-react";
import toast from "react-hot-toast";
import StatusBadge from "../../../components/admin/StatusBadge";
import Button from "../../../components/common/Button";
import ConfirmDialog from "../../../components/common/ConfirmDialog";
import Input from "../../../components/common/Input";
import Loader from "../../../components/common/Loader";
import Modal from "../../../components/common/Modal";
import {
  createCategory,
  deleteCategory,
  getAdminCategories,
  updateCategory,
} from "../../../services/categoryService";

import { extractFieldErrors } from "../../../utils/validation";
import { categorySchema } from "../../../validations/adminSchemas";

const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/jpg", "image/png", "image/webp"];
const MAX_IMAGE_BYTES = 8 * 1024 * 1024;

export default function CategoryManagement() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [saving, setSaving] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});

  const [form, setForm] = useState({
    name: "",
    description: "",
    propertyTypeGroup: "residential",
    displayOrder: 0,
    isActive: true,
    imageFile: null,
  });

  const load = useCallback(() => {
    setLoading(true);
    getAdminCategories()
      .then(setCategories)
      .catch((err) => toast.error(err.message))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    document.title = "Property Categories | Coxora Admin";
    load();
  }, [load]);

  const openCreate = () => {
    setEditing(null);
    setFieldErrors({});
    setForm({
      name: "",
      description: "",
      propertyTypeGroup: "residential",
      displayOrder: categories.length + 1,
      isActive: true,
      imageFile: null,
    });
    setModalOpen(true);
  };

  const openEdit = (cat) => {
    setEditing(cat);
    setFieldErrors({});
    setForm({
      name: cat.name,
      description: cat.description || "",
      propertyTypeGroup: cat.propertyTypeGroup || "residential",
      displayOrder: cat.displayOrder || 0,
      isActive: cat.isActive,
      imageFile: null,
    });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    const parsed = categorySchema.safeParse({
      name: form.name,
      description: form.description,
      propertyTypeGroup: form.propertyTypeGroup,
      displayOrder: form.displayOrder,
      isActive: form.isActive,
    });
    const nextErrors = {};
    if (!parsed.success) {
      for (const issue of parsed.error.issues) {
        const key = issue.path[0] || "name";
        if (!nextErrors[key]) nextErrors[key] = issue.message;
      }
    }
    if (form.imageFile) {
      if (!ALLOWED_IMAGE_TYPES.includes(form.imageFile.type)) {
        nextErrors.imageFile = "Only JPG, PNG, or WEBP images are allowed.";
      } else if (form.imageFile.size > MAX_IMAGE_BYTES) {
        nextErrors.imageFile = "Category image exceeds 8 MB limit.";
      }
    }
    if (Object.keys(nextErrors).length > 0) {
      setFieldErrors(nextErrors);
      return;
    }

    const formData = new FormData();
    formData.append("name", parsed.data.name);
    formData.append("description", parsed.data.description);
    formData.append("propertyTypeGroup", parsed.data.propertyTypeGroup);
    formData.append("displayOrder", String(parsed.data.displayOrder));
    formData.append("isActive", String(parsed.data.isActive));
    if (form.imageFile) {
      formData.append("image", form.imageFile);
    }

    try {
      setSaving(true);
      setFieldErrors({});
      if (editing) {
        await updateCategory(editing._id, formData);
        toast.success("Category updated");
      } else {
        await createCategory(formData);
        toast.success("Category created");
      }
      setModalOpen(false);
      load();
    } catch (err) {
      setFieldErrors(extractFieldErrors(err));
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    try {
      await deleteCategory(deleteTarget._id);
      toast.success("Category deleted");
      setDeleteTarget(null);
      load();
    } catch (err) {
      toast.error(err.message);
    }
  };

  if (loading) return <Loader label="Loading categories..." />;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-bold text-charcoal">
            Property Categories
          </h1>
          <p className="text-sm text-neutral-600">
            Manage dynamic property types and homepage display order.
          </p>
        </div>
        <Button onClick={openCreate}>
          <Plus className="h-4 w-4" /> Add Category
        </Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {categories.map((cat) => (
          <div
            key={cat._id}
            className="flex flex-col justify-between rounded-2xl border border-beige bg-white p-5"
          >
            <div>
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="font-heading text-lg font-semibold text-charcoal">
                    {cat.name}
                  </h3>
                  <p className="text-xs uppercase text-bronze">
                    {cat.propertyTypeGroup} &bull; Order #{cat.displayOrder}
                  </p>
                </div>
                <StatusBadge status={cat.isActive ? "active" : "closed"} />
              </div>
              <p className="mt-2 text-xs text-neutral-600">{cat.description}</p>
              <p className="mt-2 text-xs font-semibold text-charcoal">
                Linked Properties: {cat.propertyCount ?? 0}
              </p>
            </div>

            <div className="mt-4 flex justify-end gap-2 border-t border-beige pt-3">
              <Button size="sm" variant="outline" onClick={() => openEdit(cat)}>
                <Edit3 className="h-3.5 w-3.5" /> Edit
              </Button>
              <Button
                size="sm"
                variant="danger"
                onClick={() => setDeleteTarget(cat)}
              >
                <Trash2 className="h-3.5 w-3.5" />
              </Button>
            </div>
          </div>
        ))}
      </div>

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? `Edit ${editing.name}` : "Create Category"}
      >
        <form onSubmit={handleSave} noValidate className="space-y-4">
          <Input
            label="Category Name"
            required
            value={form.name}
            error={fieldErrors.name}
            onChange={(e) => {
              setFieldErrors((prev) => ({ ...prev, name: "" }));
              setForm({ ...form, name: e.target.value });
            }}
          />
          <div>
            <label className="cx-label">Type Group</label>
            <select
              value={form.propertyTypeGroup}
              onChange={(e) =>
                setForm({ ...form, propertyTypeGroup: e.target.value })
              }
              className="cx-input"
            >
              <option value="residential">Residential</option>
              <option value="plot">Plot / Land</option>
              <option value="commercial">Commercial</option>
            </select>
          </div>
          <Input
            label="Display Order"
            type="number"
            min="0"
            value={form.displayOrder}
            error={fieldErrors.displayOrder}
            onChange={(e) => {
              setFieldErrors((prev) => ({ ...prev, displayOrder: "" }));
              setForm({ ...form, displayOrder: Number(e.target.value) });
            }}
          />
          <div>
            <label className="cx-label">Description</label>
            <textarea
              rows={2}
              value={form.description}
              onChange={(e) => {
                setFieldErrors((prev) => ({ ...prev, description: "" }));
                setForm({ ...form, description: e.target.value });
              }}
              className={`cx-input ${fieldErrors.description ? "border-red-500" : ""}`}
            />
            {fieldErrors.description && (
              <p role="alert" className="mt-1 text-xs text-red-600">
                {fieldErrors.description}
              </p>
            )}
          </div>
          <div>
            <label className="cx-label">Category Image (Optional)</label>
            <input
              type="file"
              accept="image/jpeg,image/jpg,image/png,image/webp"
              onChange={(e) => {
                setFieldErrors((prev) => ({ ...prev, imageFile: "" }));
                setForm({ ...form, imageFile: e.target.files?.[0] || null });
              }}
              className={`cx-input ${fieldErrors.imageFile ? "border-red-500" : ""}`}
            />
            {fieldErrors.imageFile && (
              <p role="alert" className="mt-1 text-xs text-red-600">
                {fieldErrors.imageFile}
              </p>
            )}
          </div>
          <label className="flex items-center gap-2 text-sm text-charcoal">
            <input
              type="checkbox"
              checked={form.isActive}
              onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
              className="h-4 w-4 accent-gold"
            />
            Active on Public Website
          </label>
          <div className="flex justify-end gap-2">
            <Button variant="ghost" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={saving}>
              Save Category
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Delete Category"
        message={`Delete "${deleteTarget?.name}"? Categories referenced by existing properties cannot be deleted.`}
      />
    </div>
  );
}
