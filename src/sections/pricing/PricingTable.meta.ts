import type { SectionMeta } from "@/registry/sections";

export const pricingTableMeta: SectionMeta = {
  id: "pricing-table",
  name: "Pricing Table",
  description:
    "Semantic comparison table that shows one plan column at a time on narrow screens.",
  group: "pricing",
  tags: ["pricing", "table", "comparison", "responsive"],
  uses: ["button", "container"],
};
