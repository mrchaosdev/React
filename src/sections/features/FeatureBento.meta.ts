import type { SectionMeta } from "@/registry/sections";

export const featureBentoMeta: SectionMeta = {
  id: "feature-bento",
  name: "Feature Bento",
  description:
    "Asymmetric bento grid where each cell carries its own visual: marquee, meters, particles, swatches, stack.",
  group: "features",
  tags: ["features", "bento", "grid", "spotlight"],
  uses: ["spotlight", "border-beam", "marquee", "dot-grid", "particles", "reveal"],
};
