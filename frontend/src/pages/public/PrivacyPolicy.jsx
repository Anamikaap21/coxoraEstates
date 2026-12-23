import { useEffect } from "react";
import { useSettings } from "../../context/SettingsContext";

export default function PrivacyPolicy() {
  const { settings } = useSettings();

  useEffect(() => {
    document.title = "Privacy Policy | Coxora Estates";
  }, []);

  return (
    <div className="py-14">
      <div className="cx-container max-w-4xl rounded-2xl border border-beige bg-white p-8 shadow-sm">
        <h1 className="font-heading text-3xl font-bold text-charcoal">
          Privacy Policy
        </h1>
        <p className="mt-4 whitespace-pre-line text-sm leading-relaxed text-neutral-700">
          {settings.websiteContent?.privacyPolicyText}
        </p>
      </div>
    </div>
  );
}
