import type { SectionMeta } from "@/registry/sections";

export const testimonialsMarqueeMeta: SectionMeta = {
  id: "testimonials-marquee",
  name: "Testimonials Marquee",
  description:
    "Two counter-scrolling rows of spotlight quote cards that pause when you hover them.",
  group: "testimonials",
  tags: ["testimonials", "social-proof", "marquee", "spotlight"],
  uses: ["marquee", "spotlight"],
};
