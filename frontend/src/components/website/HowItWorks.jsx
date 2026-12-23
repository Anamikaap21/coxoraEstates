import { RevealSection } from "../common/MotionPrimitives";

const STEPS = [
  {
    step: "01",
    title: "Explore Verified Listings",
    description:
      "Browse curated residential and commercial properties for purchase or lease with transparent pricing and specifications.",
  },
  {
    step: "02",
    title: "Schedule a Site Visit",
    description:
      "Book a private property walkthrough at your preferred date and time directly with the Coxora Estates team.",
  },
  {
    step: "03",
    title: "Submit Booking & Documents",
    description:
      "Initiate a booking request from your authenticated account and upload required verification documents securely.",
  },
  {
    step: "04",
    title: "Verification & Possession",
    description:
      "Track document approval, agreement milestones, and formal handover seamlessly inside your customer dashboard.",
  },
];

export default function HowItWorks() {
  return (
    <section className="bg-ivory py-16 sm:py-24">
      <div className="cx-container">
        <RevealSection className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-bronze">
            Transparent Process
          </p>
          <h2 className="mt-2 font-heading text-3xl font-bold text-charcoal sm:text-4xl">
            How It Works
          </h2>
          <div className="mx-auto mt-3 h-0.5 w-16 bg-gold" />
        </RevealSection>

        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((item, idx) => (
            <RevealSection key={item.step} delay={idx * 0.08}>
              <div className="relative h-full rounded-2xl border border-beige bg-white p-6 shadow-sm transition hover:border-gold/70">
                <span className="font-heading text-3xl font-bold text-gold">
                  {item.step}
                </span>
                <h3 className="mt-3 font-heading text-lg font-semibold text-charcoal">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-neutral-600">
                  {item.description}
                </p>
              </div>
            </RevealSection>
          ))}
        </div>
      </div>
    </section>
  );
}
