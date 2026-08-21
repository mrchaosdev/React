import type { SectionMeta } from "@/registry/sections";

export const faqSectionMeta: SectionMeta = {
  id: "faq-section",
  name: "FAQ Section",
  description:
    "Single-open accordion with animated height and a rotating plus icon.",
  group: "faq",
  tags: ["faq", "accordion", "content"],
  uses: ["reveal"],
};
