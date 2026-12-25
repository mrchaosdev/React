import type { SectionMeta } from "@/registry/sections";

export const ctaOversizedMeta: SectionMeta = {
  id: "cta-oversized",
  name: "CTA Oversized",
  description:
    "Closing block set in viewport-scale type under a scroll-reactive ticker. The whole panel is the link.",
  group: "cta",
  tags: ["cta", "typography", "footer-cta", "marquee"],
  uses: ["scroll-velocity"],
};
