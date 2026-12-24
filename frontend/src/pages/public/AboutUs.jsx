import { useEffect } from "react";
import { Link } from "react-router-dom";
import { Award, Building2, ShieldCheck } from "lucide-react";
import { DirectContactStrip } from "../../components/common/ContactLinks";
import { RevealSection } from "../../components/common/MotionPrimitives";
import PageHeroBanner from "../../components/website/PageHeroBanner";
import { useSettings } from "../../context/SettingsContext";

export default function AboutUs() {
  const { settings } = useSettings();

  useEffect(() => {
    document.title = "About Us | Coxora Estates";
  }, []);

  return (
    <div>
      <PageHeroBanner
        eyebrow="About Coxora Estates"
        title={
          settings.websiteContent?.aboutHeadline ||
          "Direct, Transparent Real Estate Advisory & Ownership"
        }
        subtitle={settings.websiteContent?.aboutStory}
        backgroundImage="/images/backgrounds/bg-about-corporate.webp"
      />

      <div className="cx-container max-w-5xl space-y-12 py-14 sm:py-20">
        <div className="grid gap-6 md:grid-cols-3">
          {[
            {
              icon: ShieldCheck,
              title: "Direct Accountability",
              desc: "We never operate as an unverified third-party listing board. Every property is managed in-house.",
            },
            {
              icon: Building2,
              title: "Residential & Commercial",
              desc: "From luxury penthouses and gated villas to residential plots and commercial suites.",
            },
            {
              icon: Award,
              title: "Verified Documentation",
              desc: "Dedicated manual compliance verification with encrypted private document storage.",
            },
          ].map((card, idx) => {
            const Icon = card.icon;
            return (
              <RevealSection key={card.title} delay={idx * 0.08}>
                <div className="h-full rounded-2xl border border-beige bg-white p-6 shadow-sm">
                  <Icon className="h-7 w-7 text-gold-dark" />
                  <h3 className="mt-4 font-heading text-xl font-semibold text-charcoal">
                    {card.title}
                  </h3>
                  <p className="mt-2 text-sm text-neutral-600">{card.desc}</p>
                </div>
              </RevealSection>
            );
          })}
        </div>

        <RevealSection className="rounded-2xl bg-charcoal p-8 text-ivory sm:p-10">
          <h2 className="font-heading text-2xl font-bold text-gold-light">
            Our Mission
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-neutral-300">
            {settings.websiteContent?.aboutMission}
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              to="/properties"
              className="rounded-lg bg-gold px-5 py-2.5 text-sm font-semibold text-charcoal"
            >
              Explore Portfolio
            </Link>
            <Link
              to="/contact"
              className="rounded-lg border border-gold/50 px-5 py-2.5 text-sm font-semibold text-gold-light"
            >
              Speak With Our Team
            </Link>
          </div>
        </RevealSection>
        <DirectContactStrip heading="Connect with Coxora Estates" />
      </div>
    </div>
  );
}
