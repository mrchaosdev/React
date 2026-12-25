import type { SectionMeta } from "@/registry/sections";

export const ctaEmailMeta: SectionMeta = {
  id: "cta-email",
  name: "CTA Email",
  description:
    "Inline email signup with a labelled field, validation, sending, success and error states.",
  group: "cta",
  tags: ["cta", "form", "newsletter", "accessible"],
  uses: ["button", "container", "spinner"],
};
