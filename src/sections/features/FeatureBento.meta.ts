import type { SectionMeta } from "@/registry/sections";

export const featureBentoMeta: SectionMeta = {
  id: "feature-bento",
  name: "Feature Bento",
  description:
    "Ruled, uneven feature grid where each cell shows its own thing: ticker, weights, particles, swatches, code.",
  group: "features",
  tags: ["features", "bento", "grid", "spotlight"],
  uses: ["marquee", "particles", "container"],
};
