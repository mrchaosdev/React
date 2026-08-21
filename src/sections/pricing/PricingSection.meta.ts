import type { SectionMeta } from "@/registry/sections";

export const pricingSectionMeta: SectionMeta = {
  id: "pricing-section",
  name: "Pricing Section",
  description:
    "Three tiers with a monthly/yearly switch, a beam-lit featured plan and tilt on hover.",
  group: "pricing",
  tags: ["pricing", "plans", "conversion", "toggle"],
  uses: ["tilt", "border-beam", "reveal", "button", "badge"],
};
