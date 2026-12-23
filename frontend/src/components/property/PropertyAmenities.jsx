import { CheckCircle2 } from "lucide-react";

export default function PropertyAmenities({ amenities = [] }) {
  if (!amenities || amenities.length === 0) return null;

  return (
    <div className="rounded-2xl border border-beige bg-white p-6">
      <h3 className="mb-4 font-heading text-xl font-semibold text-charcoal">
        Amenities & Features
      </h3>
      <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-3">
        {amenities.map((item) => (
          <div
            key={item}
            className="flex items-center gap-2.5 rounded-xl bg-ivory px-3.5 py-2.5 text-sm text-charcoal"
          >
            <CheckCircle2 className="h-4 w-4 shrink-0 text-gold-dark" />
            <span>{item}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
