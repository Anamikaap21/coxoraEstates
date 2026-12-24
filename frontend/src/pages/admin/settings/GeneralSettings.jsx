import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import Button from "../../../components/common/Button";
import Input from "../../../components/common/Input";
import Loader from "../../../components/common/Loader";
import { useSettings } from "../../../context/SettingsContext";
import {
  getAdminSettings,
  updateAdminSettings,
  uploadCompanyLogo,
} from "../../../services/settingsService";
import { extractFieldErrors } from "../../../utils/validation";
import { generalSettingsSchema } from "../../../validations/adminSchemas";
import DocumentSettings from "./DocumentSettings";

export default function GeneralSettings() {
  const { refreshSettings } = useSettings();
  const [settings, setSettings] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});

  useEffect(() => {
    document.title = "Company Settings | Coxora Admin";
    getAdminSettings()
      .then(setSettings)
      .finally(() => setLoading(false));
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    const parsed = generalSettingsSchema.safeParse({
      companyName: settings?.companyName || "",
      companyTagline: settings?.companyTagline || "",
      companyDescription: settings?.companyDescription || "",
      contactPhone: settings?.contactPhone || "",
      whatsappNumber: settings?.whatsappNumber || "",
      supportEmail: settings?.supportEmail || "",
      officeAddress: settings?.officeAddress || "",
      businessHours: settings?.businessHours || "",
      googleMapsLink: settings?.mapLocation?.googleMapsLink || "",
      bookingInstructions: settings?.bookingInstructions || "",
    });
    if (!parsed.success) {
      const nextErrors = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0] || "companyName";
        if (!nextErrors[key]) nextErrors[key] = issue.message;
      }
      setFieldErrors(nextErrors);
      toast.error("Please correct the highlighted fields.");
      return;
    }

    try {
      setSaving(true);
      setFieldErrors({});
      await updateAdminSettings(settings);
      await refreshSettings();
      toast.success("Company settings updated");
    } catch (err) {
      setFieldErrors(extractFieldErrors(err));
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleLogoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const fd = new FormData();
    fd.append("logo", file);
    try {
      const updated = await uploadCompanyLogo(fd);
      setSettings(updated);
      await refreshSettings();
      toast.success("Company logo updated");
    } catch (err) {
      toast.error(err.message);
    }
  };

  if (loading || !settings) return <Loader label="Loading settings..." />;

  return (
    <div className="space-y-10">
      <div>
        <h1 className="font-heading text-2xl font-bold text-charcoal">
          Company & Portal Settings
        </h1>
        <p className="text-sm text-neutral-600">
          Configure public contact details, WhatsApp number, office map, booking instructions, and document rules.
        </p>
      </div>

      <form
        onSubmit={handleSave}
        noValidate
        className="space-y-6 rounded-2xl border border-beige bg-white p-6"
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            label="Company Name"
            required
            value={settings.companyName || ""}
            error={fieldErrors.companyName}
            onChange={(e) => {
              setFieldErrors((prev) => ({ ...prev, companyName: "" }));
              setSettings({ ...settings, companyName: e.target.value });
            }}
          />
          <Input
            label="Tagline"
            value={settings.companyTagline || ""}
            onChange={(e) =>
              setSettings({ ...settings, companyTagline: e.target.value })
            }
          />
          <Input
            label="Contact Phone"
            type="tel"
            inputMode="tel"
            value={settings.contactPhone || ""}
            error={fieldErrors.contactPhone}
            onChange={(e) => {
              setFieldErrors((prev) => ({ ...prev, contactPhone: "" }));
              setSettings({ ...settings, contactPhone: e.target.value });
            }}
            placeholder="e.g. +91 9528621934"
          />
          <Input
            label="WhatsApp Number (with country code)"
            type="tel"
            inputMode="tel"
            value={settings.whatsappNumber || ""}
            error={fieldErrors.whatsappNumber}
            onChange={(e) => {
              setFieldErrors((prev) => ({ ...prev, whatsappNumber: "" }));
              setSettings({ ...settings, whatsappNumber: e.target.value });
            }}
            placeholder="e.g. +91 9528621934"
          />
          <Input
            label="Support Email"
            type="email"
            value={settings.supportEmail || ""}
            error={fieldErrors.supportEmail}
            onChange={(e) => {
              setFieldErrors((prev) => ({ ...prev, supportEmail: "" }));
              setSettings({ ...settings, supportEmail: e.target.value });
            }}
          />
          <Input
            label="Business Hours"
            value={settings.businessHours || ""}
            onChange={(e) =>
              setSettings({ ...settings, businessHours: e.target.value })
            }
          />
          <div className="sm:col-span-2">
            <Input
              label="Office Address"
              value={settings.officeAddress || ""}
              onChange={(e) =>
                setSettings({ ...settings, officeAddress: e.target.value })
              }
            />
          </div>
          <Input
            label="Google Maps Link"
            type="url"
            value={settings.mapLocation?.googleMapsLink || ""}
            error={fieldErrors.googleMapsLink}
            onChange={(e) => {
              setFieldErrors((prev) => ({ ...prev, googleMapsLink: "" }));
              setSettings({
                ...settings,
                mapLocation: {
                  ...(settings.mapLocation || {}),
                  googleMapsLink: e.target.value,
                },
              });
            }}
          />
          <div>
            <label className="cx-label">Replace Company Logo</label>
            <input
              type="file"
              accept="image/*"
              onChange={handleLogoUpload}
              className="cx-input"
            />
          </div>
        </div>

        <div>
          <label className="cx-label">Company Description</label>
          <textarea
            rows={2}
            value={settings.companyDescription || ""}
            onChange={(e) =>
              setSettings({ ...settings, companyDescription: e.target.value })
            }
            className="cx-input"
          />
        </div>

        <div>
          <label className="cx-label">Customer Booking Instructions</label>
          <textarea
            rows={2}
            value={settings.bookingInstructions || ""}
            onChange={(e) =>
              setSettings({ ...settings, bookingInstructions: e.target.value })
            }
            className="cx-input"
          />
        </div>

        <Button type="submit" loading={saving}>
          Save Settings
        </Button>
      </form>

      <DocumentSettings />
    </div>
  );
}
