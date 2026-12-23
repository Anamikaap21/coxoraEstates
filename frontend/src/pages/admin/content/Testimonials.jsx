import { useCallback, useEffect, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import toast from "react-hot-toast";
import StatusBadge from "../../../components/admin/StatusBadge";
import Button from "../../../components/common/Button";
import Input from "../../../components/common/Input";
import Loader from "../../../components/common/Loader";
import Modal from "../../../components/common/Modal";
import {
  createTestimonial,
  deleteTestimonial,
  getAdminTestimonials,
  updateTestimonial,
} from "../../../services/contentService";
import { extractFieldErrors } from "../../../utils/validation";
import { testimonialFormSchema } from "../../../validations/adminSchemas";

export default function TestimonialsAdmin() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [form, setForm] = useState({
    clientName: "",
    clientTitle: "",
    location: "",
    transactionType: "buy",
    quote: "",
    rating: 5,
    isPublished: true,
  });

  const load = useCallback(() => {
    setLoading(true);
    getAdminTestimonials()
      .then(setItems)
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    document.title = "Testimonials | Coxora Admin";
    load();
  }, [load]);

  const handleCreate = async (e) => {
    e.preventDefault();
    const parsed = testimonialFormSchema.safeParse(form);
    if (!parsed.success) {
      const nextErrors = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0] || "clientName";
        if (!nextErrors[key]) nextErrors[key] = issue.message;
      }
      setFieldErrors(nextErrors);
      return;
    }

    try {
      setSaving(true);
      setFieldErrors({});
      await createTestimonial(parsed.data);
      toast.success("Testimonial added");
      setModalOpen(false);
      setForm({
        clientName: "",
        clientTitle: "",
        location: "",
        transactionType: "buy",
        quote: "",
        rating: 5,
        isPublished: true,
      });
      load();
    } catch (err) {
      setFieldErrors(extractFieldErrors(err));
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  const togglePublish = async (t) => {
    await updateTestimonial(t._id, { isPublished: !t.isPublished });
    toast.success("Publication updated");
    load();
  };

  const handleDelete = async (id) => {
    await deleteTestimonial(id);
    toast.success("Testimonial deleted");
    load();
  };

  if (loading) return <Loader label="Loading testimonials..." />;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-bold text-charcoal">
            Verified Client Testimonials
          </h1>
          <p className="text-sm text-neutral-600">
            Only authentic testimonials published here appear on the public website.
          </p>
        </div>
        <Button onClick={() => setModalOpen(true)}>
          <Plus className="h-4 w-4" /> Add Testimonial
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {items.map((t) => (
          <div
            key={t._id}
            className="flex flex-col justify-between rounded-2xl border border-beige bg-white p-5"
          >
            <div>
              <div className="flex items-center justify-between">
                <h3 className="font-heading text-lg font-semibold text-charcoal">
                  {t.clientName}
                </h3>
                <StatusBadge status={t.isPublished ? "published" : "draft"} />
              </div>
              <p className="text-xs text-neutral-500">
                {[t.clientTitle, t.location].filter(Boolean).join(" • ")}
              </p>
              <p className="mt-3 text-sm italic text-neutral-700">"{t.quote}"</p>
            </div>
            <div className="mt-4 flex justify-end gap-2 border-t border-beige pt-3">
              <Button size="sm" variant="outline" onClick={() => togglePublish(t)}>
                {t.isPublished ? "Unpublish" : "Publish"}
              </Button>
              <Button size="sm" variant="danger" onClick={() => handleDelete(t._id)}>
                <Trash2 className="h-3.5 w-3.5" />
              </Button>
            </div>
          </div>
        ))}
      </div>

      <Modal
        isOpen={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setFieldErrors({});
        }}
        title="Add Client Testimonial"
      >
        <form onSubmit={handleCreate} noValidate className="space-y-4">
          <Input
            label="Client Name"
            required
            value={form.clientName}
            error={fieldErrors.clientName}
            onChange={(e) => {
              setFieldErrors((prev) => ({ ...prev, clientName: "" }));
              setForm({ ...form, clientName: e.target.value });
            }}
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Client Role / Title"
              value={form.clientTitle}
              onChange={(e) => setForm({ ...form, clientTitle: e.target.value })}
            />
            <Input
              label="City / Location"
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
            />
          </div>
          <div>
            <label className="cx-label">
              Quote <span className="text-red-600">*</span>
            </label>
            <textarea
              rows={3}
              aria-invalid={fieldErrors.quote ? "true" : "false"}
              value={form.quote}
              onChange={(e) => {
                setFieldErrors((prev) => ({ ...prev, quote: "" }));
                setForm({ ...form, quote: e.target.value });
              }}
              className={`cx-input ${fieldErrors.quote ? "border-red-500" : ""}`}
            />
            {fieldErrors.quote && (
              <p role="alert" className="mt-1 text-xs text-red-600">
                {fieldErrors.quote}
              </p>
            )}
          </div>
          <label className="flex items-center gap-2 text-sm text-charcoal">
            <input
              type="checkbox"
              checked={form.isPublished}
              onChange={(e) =>
                setForm({ ...form, isPublished: e.target.checked })
              }
              className="h-4 w-4 accent-gold"
            />
            Publish immediately
          </label>
          <Button type="submit" loading={saving}>
            Save Testimonial
          </Button>
        </form>
      </Modal>
    </div>
  );
}
