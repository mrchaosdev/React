import { useEffect } from "react";
import { TemplateChrome } from "@/components/site/TemplateChrome";
import { FloatingNavbar } from "@/sections/navbar/FloatingNavbar";
import { HeroAurora } from "@/sections/hero/HeroAurora";
import { StatsSection } from "@/sections/stats/StatsSection";
import { FeatureBento } from "@/sections/features/FeatureBento";
import { TestimonialsMarquee } from "@/sections/testimonials/TestimonialsMarquee";
import { CTASection } from "@/sections/cta/CTASection";
import { FooterMinimal } from "@/sections/footer/FooterMinimal";

/**
 * Web3 launch page — sections only, no new markup.
 * Applies the web3 preset while mounted and restores the previous one on exit.
 */
export function Web3LaunchTemplate() {
  useEffect(() => {
    const root = document.documentElement;
    const previous = root.getAttribute("data-preset");
    root.setAttribute("data-preset", "web3");
    return () => {
      if (previous) root.setAttribute("data-preset", previous);
      else root.removeAttribute("data-preset");
    };
  }, []);

  return (
    <div id="top" className="min-h-screen bg-[var(--background)]">
      <TemplateChrome name="Web3 Launch" />
      <FloatingNavbar
        brand="NOVA"
        cta="Launch app"
        links={[
          { label: "Protocol", href: "#features" },
          { label: "Ecosystem", href: "#features" },
          { label: "Roadmap", href: "#features" },
        ]}
      />
      <HeroAurora
        eyebrow="Mainnet live"
        title="Liquidity that"
        highlight="routes itself"
        description="A permissionless routing layer for on-chain execution. Non-custodial, audited, and fast enough to feel local."
        primaryCta="Launch app"
        secondaryCta="Read docs"
      />
      <StatsSection
        stats={[
          { label: "Total value locked", value: 412, suffix: "M" },
          { label: "Chains supported", value: 14 },
          { label: "Avg. settlement", value: 1.8, suffix: "s", decimals: 1 },
          { label: "Audits passed", value: 6 },
        ]}
      />
      <FeatureBento />
      <TestimonialsMarquee />
      <CTASection
        title="Ship your protocol with a"
        highlight="front end that lands"
        description="Every section here is a component in the library. Swap the copy, keep the motion."
        cta="Launch app"
      />
      <FooterMinimal brand="NOVA" note="Non-custodial. Open source. Audited twice." />
    </div>
  );
}

export default Web3LaunchTemplate;
