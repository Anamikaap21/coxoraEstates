import { FileCheck2, KeyRound, Lock, ShieldCheck } from "lucide-react";
import { RevealSection } from "../common/MotionPrimitives";

const PILLARS = [
  {
    icon: ShieldCheck,
    title: "100% Direct Company Management",
    description:
      "Every listing is evaluated and managed directly by Coxora Estates with zero third-party brokers or hidden intermediaries.",
  },
  {
    icon: FileCheck2,
    title: "Thorough Document Verification",
    description:
      "Dedicated compliance review of title deeds, ownership proofs, and booking paperwork before any confirmation.",
  },
  {
    icon: Lock,
    title: "Encrypted Private Document Vault",
    description:
      "Customer identity and ownership records are encrypted at rest and never exposed in public folders or report exports.",
  },
  {
    icon: KeyRound,
    title: "End-to-End Concierge Closing",
    description:
      "From guided site visits to lease onboarding or sale completion, our team tracks every milestone in your portal.",
  },
];

export default function WhyChooseUs() {
  return (
    <section className="bg-charcoal py-16 text-ivory sm:py-24">
      <div className="cx-container">
        <RevealSection className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-gold">
            The Coxora Standard
          </p>
          <h2 className="mt-2 font-heading text-3xl font-bold text-white sm:text-4xl">
            Why Choose Coxora Estates
          </h2>
          <div className="mx-auto mt-3 h-0.5 w-16 bg-gold" />
        </RevealSection>

        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {PILLARS.map((item, idx) => {
            const Icon = item.icon;
            return (
              <RevealSection key={item.title} delay={idx * 0.08}>
                <div className="h-full rounded-2xl border border-charcoal-muted bg-charcoal-light p-6 transition hover:-translate-y-1 hover:border-gold/70">
                  <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-gold/15 text-gold">
                    <Icon className="h-6 w-6" />
                  </div>
                  <h3 className="font-heading text-lg font-semibold text-white">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-neutral-300">
                    {item.description}
                  </p>
                </div>
              </RevealSection>
            );
          })}
        </div>
      </div>
    </section>
  );
}
