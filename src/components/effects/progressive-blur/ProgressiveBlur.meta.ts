import type { ComponentMeta } from "@/types/component";

export const progressiveBlurMeta: ComponentMeta = {
  id: "progressive-blur",
  name: "Progressive Blur",
  description:
    "Gradient blur toward one edge, built from stacked masked backdrop-filter layers.",
  category: "effects",
  tags: ["blur", "mask", "gradient", "overlay", "ios"],
  engine: "css",
  difficulty: "medium",
  status: "stable",
  performance: "medium",
  mobile: "reduced",
  reducedMotion: true,
  dependencies: [],
  props: [
    { name: "side", type: '"top" | "bottom" | "left" | "right"', default: '"bottom"' },
    { name: "layers", type: "number", default: "6", description: "More layers, smoother ramp, more cost." },
    { name: "blur", type: "number", default: "24" },
    { name: "height", type: "number | string", default: "120" },
  ],
  notes: [
    "backdrop-filter is the expensive part — keep layers at 6 or below on mobile.",
    "Needs a positioned parent.",
  ],
};
