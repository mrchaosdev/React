import type { SectionMeta } from "@/registry/sections";

export const faqSectionMeta: SectionMeta = {
  id: "faq-section",
  name: "FAQ Section",
  description:
    "Single-open accordion with the heading pinned beside the list.",
  group: "faq",
  tags: ["faq", "accordion", "content"],
  uses: ["container"],
};
