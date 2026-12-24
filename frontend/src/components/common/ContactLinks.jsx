import { Phone } from "lucide-react";
import { useSettings } from "../../context/SettingsContext";
import {
  buildTelHref,
  buildWhatsAppUrl,
  getDisplayPhone,
  OFFICIAL_TEL_HREF,
} from "../../utils/whatsapp";
import WhatsAppIcon from "./WhatsAppIcon";

export function WhatsAppContactLink({
  property = null,
  className = "",
  iconClassName = "h-4 w-4 text-[#25D366]",
  showLabel = false,
}) {
  const { settings } = useSettings();
  const displayPhone = getDisplayPhone(
    settings.whatsappNumber || settings.contactPhone
  );
  const whatsappUrl = buildWhatsAppUrl(
    settings.whatsappNumber || settings.contactPhone,
    property
  );

  if (!whatsappUrl) return null;

  return (
    <a
      href={whatsappUrl}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`Chat on WhatsApp ${displayPhone}`}
      className={`inline-flex items-center gap-1.5 transition hover:opacity-85 ${className}`}
    >
      <WhatsAppIcon className={`shrink-0 ${iconClassName}`} />
      <span>{showLabel ? `WhatsApp: ${displayPhone}` : displayPhone}</span>
    </a>
  );
}

export function CallUsLink({
  className = "",
  iconClassName = "h-4 w-4",
  label = null,
}) {
  const { settings } = useSettings();
  const displayPhone = getDisplayPhone(settings.contactPhone);
  const telHref = buildTelHref(settings.contactPhone) || OFFICIAL_TEL_HREF;

  return (
    <a
      href={telHref}
      aria-label={`Call ${displayPhone}`}
      className={`inline-flex items-center gap-1.5 transition hover:opacity-85 ${className}`}
    >
      <Phone className={`shrink-0 ${iconClassName}`} />
      <span>{label || displayPhone}</span>
    </a>
  );
}

export function DirectContactStrip({
  property = null,
  heading = "Need help choosing or scheduling a visit?",
  className = "",
}) {
  const { settings } = useSettings();
  const displayPhone = getDisplayPhone(settings.contactPhone);
  const telHref = buildTelHref(settings.contactPhone) || OFFICIAL_TEL_HREF;
  const whatsappUrl = buildWhatsAppUrl(
    settings.whatsappNumber || settings.contactPhone,
    property
  );

  return (
    <div
      className={`flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-gold/40 bg-ivory/90 px-5 py-4 shadow-sm ${className}`}
    >
      <div>
        <p className="font-heading text-base font-semibold text-charcoal">
          {heading}
        </p>
        <p className="text-xs text-neutral-600">
          Speak directly with the Coxora Estates advisory team.
        </p>
      </div>
      <div className="flex flex-wrap items-center gap-2.5">
        {whatsappUrl && (
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-lg bg-[#25D366] px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-[#1EBE5D]"
          >
            <WhatsAppIcon className="h-4 w-4 text-white" />
            <span>{displayPhone}</span>
          </a>
        )}
        <a
          href={telHref}
          className="inline-flex items-center gap-2 rounded-lg border border-gold bg-white px-4 py-2 text-xs font-semibold text-charcoal transition hover:bg-gold/15"
        >
          <Phone className="h-3.5 w-3.5 text-gold-dark" />
          <span>Call Us</span>
        </a>
      </div>
    </div>
  );
}
