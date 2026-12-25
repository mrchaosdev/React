import type { SectionMeta } from "@/registry/sections";

export const footerLargeMeta: SectionMeta = {
  id: "footer-large",
  name: "Footer Large",
  description:
    "Tall footer with link columns, the brand set across the full width over a pointer-lit dot field.",
  group: "footer",
  tags: ["footer", "wordmark", "links", "dot-grid"],
  uses: ["container", "dot-grid"],
};
