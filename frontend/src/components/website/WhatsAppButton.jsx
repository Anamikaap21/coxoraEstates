import { Link } from "react-router-dom";
import { MessageCircle } from "lucide-react";
import { useSettings } from "../../context/SettingsContext";
import { buildWhatsAppUrl } from "../../utils/whatsapp";
import WhatsAppIcon from "../common/WhatsAppIcon";

export default function WhatsAppButton() {
  const { settings, activeProperty } = useSettings();
  const whatsappUrl = buildWhatsAppUrl(settings.whatsappNumber, activeProperty);

  if (!whatsappUrl) {
    return (
      <Link
        to="/contact"
        aria-label="Contact Coxora Estates"
        className="group fixed bottom-4 right-4 z-30 inline-flex items-center gap-2 rounded-full border border-gold bg-charcoal px-4 py-3 text-xs font-semibold text-gold-light shadow-luxury transition hover:bg-charcoal-light sm:bottom-6 sm:right-6"
      >
        <MessageCircle className="h-4 w-4 text-gold" />
        <span className="hidden sm:inline">Enquire Now</span>
      </Link>
    );
  }

  return (
    <a
      href={whatsappUrl}
      target="_blank"
      rel="noopener noreferrer"
      title="Chat with us on WhatsApp"
      aria-label="Chat with Coxora Estates on WhatsApp"
      className="cx-whatsapp-ring group fixed bottom-4 right-4 z-30 inline-flex h-12 w-12 items-center justify-center rounded-full bg-[#25D366] text-white shadow-luxury transition-transform duration-200 hover:scale-105 hover:bg-[#1EBE5D] sm:bottom-6 sm:right-6 sm:h-auto sm:w-auto sm:gap-2 sm:px-4 sm:py-3"
    >
      <WhatsAppIcon className="h-6 w-6 shrink-0 text-white sm:h-5 sm:w-5" />
      <span className="hidden text-xs font-semibold sm:inline">WhatsApp</span>
      <span className="pointer-events-none absolute -top-10 right-0 whitespace-nowrap rounded-lg bg-charcoal px-3 py-1.5 text-[11px] font-medium text-gold-light opacity-0 shadow-md transition-opacity duration-200 group-hover:opacity-100">
        Chat with us on WhatsApp
      </span>
    </a>
  );
}
