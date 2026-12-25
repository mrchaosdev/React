import type { SectionMeta } from "@/registry/sections";

export const testimonialsMarqueeMeta: SectionMeta = {
  id: "testimonials-marquee",
  name: "Testimonials Marquee",
  description:
    "Two counter-running quote rows with placeholder copy; a static grid under reduced motion.",
  group: "testimonials",
  tags: ["testimonials", "social-proof", "marquee", "spotlight"],
  uses: ["marquee", "container"],
};
