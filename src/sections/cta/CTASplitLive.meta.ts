import type { SectionMeta } from "@/registry/sections";

export const ctaSplitLiveMeta: SectionMeta = {
  id: "cta-split-live",
  name: "CTA Split Live",
  description:
    "Full-bleed split with the offer on one side and a switchable live background on the other.",
  group: "cta",
  tags: ["cta", "split", "live", "webgl"],
  uses: ["hex-mesh", "topographic-lines", "wave-field", "button"],
};
