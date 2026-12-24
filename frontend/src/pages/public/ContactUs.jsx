import { useEffect } from "react";
import { Clock, Mail, MapPin, Phone } from "lucide-react";
import WhatsAppIcon from "../../components/common/WhatsAppIcon";
import EnquiryForm from "../../components/forms/EnquiryForm";
import PageHeroBanner from "../../components/website/PageHeroBanner";
import { useSettings } from "../../context/SettingsContext";
import {
  buildTelHref,
  buildWhatsAppUrl,
  getDisplayPhone,
  OFFICIAL_TEL_HREF,
} from "../../utils/whatsapp";

export default function ContactUs() {
  const { settings } = useSettings();
  const displayPhone = getDisplayPhone(settings.contactPhone);
  const telHref = buildTelHref(settings.contactPhone) || OFFICIAL_TEL_HREF;
  const whatsappUrl = buildWhatsAppUrl(
    settings.whatsappNumber || settings.contactPhone
  );

  useEffect(() => {
    document.title = "Contact Us | Coxora Estates";
  }, []);

  return (
    <div>
      <PageHeroBanner
        eyebrow="Direct Concierge Desk"
        title="Contact Coxora Estates"
        subtitle="Reach out for private viewings, acquisition guidance, property selling valuations, or rental assistance."
        backgroundImage="/images/backgrounds/bg-contact-office.webp"
      />

      <div className="cx-container py-12 sm:py-16">
        <div className="grid gap-8 lg:grid-cols-12">
          <div className="space-y-5 lg:col-span-5">
            <div className="space-y-5 rounded-2xl border border-beige bg-white p-6 shadow-sm">
              {settings.officeAddress && (
                <div className="flex items-start gap-3">
                  <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-gold-dark" />
                  <div>
                    <p className="text-xs font-semibold uppercase text-bronze">
                      Office Address
                    </p>
                    <p className="mt-1 text-sm text-charcoal">{settings.officeAddress}</p>
                  </div>
                </div>
              )}

              {whatsappUrl && (
                <div className="flex items-start gap-3">
                  <WhatsAppIcon className="mt-0.5 h-5 w-5 shrink-0 text-[#25D366]" />
                  <div>
                    <p className="text-xs font-semibold uppercase text-bronze">
                      WhatsApp &amp; Advisory Line
                    </p>
                    <a
                      href={whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-1 inline-flex items-center gap-1.5 text-sm font-semibold text-charcoal hover:text-[#1EBE5D]"
                    >
                      <WhatsAppIcon className="h-4 w-4 text-[#25D366]" />
                      <span>{displayPhone}</span>
                    </a>
                  </div>
                </div>
              )}

              <div className="flex items-start gap-3">
                <Phone className="mt-0.5 h-5 w-5 shrink-0 text-gold-dark" />
                <div>
                  <p className="text-xs font-semibold uppercase text-bronze">
                    Direct Call
                  </p>
                  <a
                    href={telHref}
                    className="mt-1 block text-sm font-medium text-charcoal hover:text-bronze"
                  >
                    {displayPhone}
                  </a>
                </div>
              </div>

              {settings.supportEmail && (
                <div className="flex items-start gap-3">
                  <Mail className="mt-0.5 h-5 w-5 shrink-0 text-gold-dark" />
                  <div>
                    <p className="text-xs font-semibold uppercase text-bronze">Email</p>
                    <a
                      href={`mailto:${settings.supportEmail}`}
                      className="mt-1 block text-sm font-medium text-charcoal hover:text-bronze"
                    >
                      {settings.supportEmail}
                    </a>
                  </div>
                </div>
              )}

              {settings.businessHours && (
                <div className="flex items-start gap-3">
                  <Clock className="mt-0.5 h-5 w-5 shrink-0 text-gold-dark" />
                  <div>
                    <p className="text-xs font-semibold uppercase text-bronze">
                      Business Hours
                    </p>
                    <p className="mt-1 text-sm text-charcoal">{settings.businessHours}</p>
                  </div>
                </div>
              )}

              {whatsappUrl && (
                <div className="grid gap-2.5 sm:grid-cols-2">
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-center gap-2 rounded-lg bg-[#25D366] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#1EBE5D]"
                  >
                    <WhatsAppIcon className="h-4 w-4 text-white" /> Chat on WhatsApp
                  </a>
                  <a
                    href={telHref}
                    className="flex items-center justify-center gap-2 rounded-lg border border-gold bg-ivory px-4 py-2.5 text-sm font-semibold text-charcoal transition hover:bg-gold/15"
                  >
                    <Phone className="h-4 w-4 text-gold-dark" /> Call Us
                  </a>
                </div>
              )}

              {settings.mapLocation?.googleMapsLink && (
                <a
                  href={settings.mapLocation.googleMapsLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block rounded-lg border border-gold bg-ivory px-4 py-2 text-center text-xs font-semibold text-bronze hover:bg-gold/15"
                >
                  Open Office Location in Maps
                </a>
              )}
            </div>
          </div>

          <div className="rounded-2xl border border-beige bg-white p-6 shadow-luxury lg:col-span-7">
            <h2 className="mb-4 font-heading text-2xl font-semibold text-charcoal">
              Send an Enquiry
            </h2>
            <EnquiryForm />
          </div>
        </div>
      </div>
    </div>
  );
}
