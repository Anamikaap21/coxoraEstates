import { useEffect } from "react";
import { Clock, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import EnquiryForm from "../../components/forms/EnquiryForm";
import PageHeroBanner from "../../components/website/PageHeroBanner";
import { useSettings } from "../../context/SettingsContext";
import { buildWhatsAppUrl } from "../../utils/whatsapp";

export default function ContactUs() {
  const { settings } = useSettings();
  const whatsappUrl = buildWhatsAppUrl(settings.whatsappNumber);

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

              {settings.contactPhone && (
                <div className="flex items-start gap-3">
                  <Phone className="mt-0.5 h-5 w-5 shrink-0 text-gold-dark" />
                  <div>
                    <p className="text-xs font-semibold uppercase text-bronze">Phone</p>
                    <a
                      href={`tel:${settings.contactPhone}`}
                      className="mt-1 block text-sm font-medium text-charcoal hover:text-bronze"
                    >
                      {settings.contactPhone}
                    </a>
                  </div>
                </div>
              )}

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
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-2 rounded-lg bg-[#1E8E5A] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#19784B]"
                >
                  <MessageCircle className="h-4 w-4" /> Chat on WhatsApp
                </a>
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
