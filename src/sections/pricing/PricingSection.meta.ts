import type { SectionMeta } from "@/registry/sections";

export const pricingSectionMeta: SectionMeta = {
  id: "pricing-section",
  name: "Pricing Section",
  description:
    "Three ruled plan columns with a yearly billing switch and a solid rule on the recommended one.",
  group: "pricing",
  tags: ["pricing", "plans", "conversion", "toggle"],
  uses: ["button", "container"],
};
