import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Mail, MapPin, Phone } from "lucide-react";
import logoImg from "../../assets/images/logo.jpg";
import { useSettings } from "../../context/SettingsContext";
import { getPublicCategories } from "../../services/categoryService";
import { resolveMediaUrl } from "../../utils/constants";
import {
  buildTelHref,
  buildWhatsAppUrl,
  getDisplayPhone,
  OFFICIAL_TEL_HREF,
} from "../../utils/whatsapp";
import WhatsAppIcon from "../common/WhatsAppIcon";

export default function Footer() {
  const { settings } = useSettings();
  const [categories, setCategories] = useState([]);

  useEffect(() => {
    getPublicCategories()
      .then((cats) => setCategories(cats.slice(0, 7)))
      .catch(() => {});
  }, []);

  const logoSrc = settings.logoUrl
    ? resolveMediaUrl(settings.logoUrl)
    : logoImg;
  const displayPhone = getDisplayPhone(settings.contactPhone);
  const telHref = buildTelHref(settings.contactPhone) || OFFICIAL_TEL_HREF;
  const whatsappUrl = buildWhatsAppUrl(
    settings.whatsappNumber || settings.contactPhone
  );

  return (
    <footer className="border-t-2 border-gold/40 bg-charcoal text-ivory">
      <div className="cx-container grid gap-10 py-14 md:grid-cols-2 lg:grid-cols-4">
        <div>
          <div className="flex items-center gap-3">
            <img
              src={logoSrc}
              alt="Coxora Estates"
              className="h-12 w-12 rounded-full border border-gold object-cover"
            />
            <div>
              <h3 className="font-heading text-xl font-bold text-gold-light">
                {settings.companyName || "Coxora Estates"}
              </h3>
              <p className="text-[10px] uppercase tracking-widest text-neutral-400">
                Direct Real Estate Advisory
              </p>
            </div>
          </div>
          <p className="mt-4 text-sm leading-relaxed text-neutral-300">
            {settings.companyDescription}
          </p>
          <div className="mt-5 flex flex-wrap gap-3 text-xs text-gold-light">
            {Object.entries(settings.socialLinks || {}).map(
              ([platform, url]) =>
                url && (
                  <a
                    key={platform}
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-md border border-charcoal-muted px-2.5 py-1 capitalize hover:border-gold"
                  >
                    {platform}
                  </a>
                )
            )}
          </div>
        </div>

        <div>
          <h4 className="mb-4 font-heading text-base font-semibold text-gold">
            Quick Links
          </h4>
          <ul className="space-y-2.5 text-sm text-neutral-300">
            <li><Link to="/" className="hover:text-gold">Home</Link></li>
            <li><Link to="/buy" className="hover:text-gold">Buy Properties</Link></li>
            <li><Link to="/rent" className="hover:text-gold">Rent Properties</Link></li>
            <li><Link to="/sell" className="hover:text-gold">Sell Your Property</Link></li>
            <li><Link to="/properties" className="hover:text-gold">All Properties</Link></li>
            <li><Link to="/about" className="hover:text-gold">About Us</Link></li>
            <li><Link to="/contact" className="hover:text-gold">Contact Us</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="mb-4 font-heading text-base font-semibold text-gold">
            Property Categories
          </h4>
          <ul className="space-y-2.5 text-sm text-neutral-300">
            {categories.length > 0 ? (
              categories.map((cat) => (
                <li key={cat._id}>
                  <Link
                    to={`/properties?category=${cat.slug}`}
                    className="hover:text-gold"
                  >
                    {cat.name}
                  </Link>
                </li>
              ))
            ) : (
              <li className="text-neutral-400">
                Categories available in Properties catalog
              </li>
            )}
          </ul>
        </div>

        <div>
          <h4 className="mb-4 font-heading text-base font-semibold text-gold">
            Contact Coxora Estates
          </h4>
          <ul className="space-y-3 text-sm text-neutral-300">
            {whatsappUrl && (
              <li>
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 font-medium text-ivory hover:text-gold"
                >
                  <WhatsAppIcon className="h-4 w-4 text-[#25D366]" />
                  <span>{displayPhone}</span>
                </a>
              </li>
            )}
            <li className="flex items-center gap-2.5">
              <Phone className="h-4 w-4 shrink-0 text-gold" />
              <a href={telHref} className="hover:text-gold">
                Call Us: {displayPhone}
              </a>
            </li>
            {settings.supportEmail && (
              <li className="flex min-w-0 items-center gap-2.5">
                <Mail className="h-4 w-4 shrink-0 text-gold" />
                <a href={`mailto:${settings.supportEmail}`} className="break-all hover:text-gold">
                  {settings.supportEmail}
                </a>
              </li>
            )}
            {settings.officeAddress && (
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
                <span>{settings.officeAddress}</span>
              </li>
            )}
            {whatsappUrl && (
              <li>
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-lg bg-[#25D366] px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-[#1EBE5D]"
                >
                  <WhatsAppIcon className="h-4 w-4 text-white" /> Chat on WhatsApp
                </a>
              </li>
            )}
          </ul>
        </div>
      </div>

      <div className="border-t border-charcoal-muted bg-black/30 py-5">
        <div className="cx-container flex flex-wrap items-center justify-between gap-4 text-xs text-neutral-400">
          <p>
            &copy; {new Date().getFullYear()} {settings.companyName || "Coxora Estates"}. All rights reserved.
          </p>
          <div className="flex gap-5">
            <Link to="/privacy-policy" className="hover:text-gold">
              Privacy Policy
            </Link>
            <Link to="/terms" className="hover:text-gold">
              Terms & Conditions
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
