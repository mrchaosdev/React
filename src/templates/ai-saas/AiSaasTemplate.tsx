import { useEffect } from "react";
import { TemplateChrome } from "@/components/site/TemplateChrome";
import { FloatingNavbar } from "@/sections/navbar/FloatingNavbar";
import { HeroAurora } from "@/sections/hero/HeroAurora";
import { LogoCloud } from "@/sections/logos/LogoCloud";
import { FeatureBento } from "@/sections/features/FeatureBento";
import { StatsSection } from "@/sections/stats/StatsSection";
import { PricingSection } from "@/sections/pricing/PricingSection";
import { FAQSection } from "@/sections/faq/FAQSection";
import { CTASection } from "@/sections/cta/CTASection";
import { FooterMinimal } from "@/sections/footer/FooterMinimal";

/** AI SaaS landing page composed entirely from registry sections. */
export function AiSaasTemplate() {
  useEffect(() => {
    const root = document.documentElement;
    const previous = root.getAttribute("data-preset");
    root.setAttribute("data-preset", "ai-saas");
    return () => {
      if (previous) root.setAttribute("data-preset", previous);
      else root.removeAttribute("data-preset");
    };
  }, []);

  return (
    <div id="top" className="min-h-screen bg-[var(--background)]">
      <TemplateChrome name="AI SaaS" />
      <FloatingNavbar brand="Vector" cta="Try free" />
      <HeroAurora
        eyebrow="Now with agents"
        title="Your team's work,"
        highlight="finally searchable"
        description="Vector reads every doc, ticket and thread you own and answers in one line instead of forty tabs."
        primaryCta="Start free"
        secondaryCta="Book a demo"
      />
      <LogoCloud />
      <FeatureBento />
      <StatsSection
        stats={[
          { label: "Queries answered", value: 4.2, suffix: "M", decimals: 1 },
          { label: "Median latency", value: 380, suffix: "ms" },
          { label: "Sources connected", value: 46 },
          { label: "Retention", value: 96, suffix: "%" },
        ]}
      />
      <PricingSection />
      <FAQSection />
      <CTASection
        title="Give your team back its"
        highlight="Monday morning"
        description="Two minutes to connect a workspace. No migration, no schema, no meetings about it."
        cta="Start free"
      />
      <FooterMinimal brand="Vector" note="Answers, not another dashboard." />
    </div>
  );
}

export default AiSaasTemplate;
