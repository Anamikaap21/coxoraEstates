import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import Loader from "../../../components/common/Loader";
import PropertyForm from "../../../components/forms/PropertyForm";
import { getAdminCategories } from "../../../services/categoryService";
import { createProperty } from "../../../services/propertyService";

export default function AddProperty() {
  const navigate = useNavigate();
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    document.title = "Add Property | Coxora Admin";
    getAdminCategories()
      .then(setCategories)
      .catch((err) => toast.error(err.message))
      .finally(() => setLoading(false));
  }, []);

  const handleSubmit = async (values) => {
    try {
      setSubmitting(true);
      const created = await createProperty(values);
      toast.success(
        `Property ${created.propertyCode} created! Now upload property photos.`
      );
      navigate(`/admin/properties/${created._id}/edit`, { replace: true });
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <Loader label="Loading categories..." />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold text-charcoal">
          Add New Property
        </h1>
        <p className="text-sm text-neutral-600">
          Save the property details first, then upload high-resolution photographs on the next screen.
        </p>
      </div>

      <PropertyForm
        categories={categories}
        onSubmit={handleSubmit}
        submitting={submitting}
        submitLabel="Create Property & Continue to Photos"
      />
    </div>
  );
}
