import { Link } from "react-router-dom";
import { MessageCircle } from "lucide-react";
import { useSettings } from "../../context/SettingsContext";
import { buildWhatsAppUrl } from "../../utils/whatsapp";

function WhatsAppBrandIcon({ className = "h-5 w-5" }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91C21.95 6.45 17.5 2 12.04 2zm5.79 14.01c-.24.68-1.42 1.3-1.95 1.38-.51.08-1.15.11-1.85-.11-.43-.14-.98-.32-1.69-.63-2.97-1.28-4.91-4.29-5.06-4.49-.15-.2-1.21-1.61-1.21-3.07 0-1.46.76-2.18 1.03-2.48.27-.3.59-.38.79-.38.2 0 .39 0 .56.01.18.01.42-.07.66.51.24.59.83 2.04.9 2.19.07.15.12.33.02.53-.1.2-.15.33-.3.51-.15.18-.31.4-.45.54-.15.15-.31.31-.13.61.18.3.79 1.31 1.7 2.12 1.17 1.04 2.16 1.37 2.46 1.52.3.15.48.13.66-.08.18-.2.76-.88.96-1.19.2-.3.4-.25.67-.15.27.1 1.73.82 2.03.97.3.15.5.22.57.34.07.13.07.72-.17 1.4z" />
    </svg>
  );
}

export default function WhatsAppButton() {
  const { settings } = useSettings();
  const whatsappUrl = buildWhatsAppUrl(settings.whatsappNumber);

  if (!whatsappUrl) {
    return (
      <Link
        to="/contact"
        aria-label="Contact Coxora Estates"
        className="group fixed bottom-5 right-5 z-40 inline-flex items-center gap-2 rounded-full border border-gold bg-charcoal px-4 py-3 text-xs font-semibold text-gold-light shadow-luxury transition hover:bg-charcoal-light"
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
      aria-label="Chat with Coxora Estates on WhatsApp"
      className="cx-whatsapp-ring group fixed bottom-5 right-5 z-40 inline-flex items-center gap-2 rounded-full bg-[#1E8E5A] px-4 py-3 text-xs font-semibold text-white shadow-luxury transition hover:scale-105 hover:bg-[#19784B]"
    >
      <WhatsAppBrandIcon className="h-5 w-5" />
      <span className="hidden sm:inline">WhatsApp Us</span>
      <span className="pointer-events-none absolute -top-9 right-0 whitespace-nowrap rounded-lg bg-charcoal px-2.5 py-1 text-[11px] text-gold-light opacity-0 shadow-md transition group-hover:opacity-100">
        Chat directly with Coxora Estates
      </span>
    </a>
  );
}
