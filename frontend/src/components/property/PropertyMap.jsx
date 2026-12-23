import { ExternalLink, MapPin } from "lucide-react";

export default function PropertyMap({
  fullAddress,
  city,
  locality,
  latitude,
  longitude,
}) {
  const query =
    latitude && longitude
      ? `${latitude},${longitude}`
      : encodeURIComponent(`${fullAddress || ""}, ${locality || ""}, ${city || ""}`);

  const mapsLink = `https://www.google.com/maps/search/?api=1&query=${query}`;

  return (
    <div className="rounded-2xl border border-beige bg-white p-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h3 className="font-heading text-xl font-semibold text-charcoal">
            Location & Neighbourhood
          </h3>
          <p className="mt-2 flex items-start gap-2 text-sm text-neutral-600">
            <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gold-dark" />
            <span>
              {fullAddress}, {locality}, {city}
            </span>
          </p>
          {latitude && longitude && (
            <p className="mt-1 text-xs text-neutral-500">
              Coordinates: {latitude}, {longitude}
            </p>
          )}
        </div>

        <a
          href={mapsLink}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 rounded-lg border border-gold bg-ivory px-4 py-2 text-xs font-semibold text-bronze transition hover:bg-gold/15"
        >
          Open in Google Maps <ExternalLink className="h-3.5 w-3.5" />
        </a>
      </div>
    </div>
  );
}
