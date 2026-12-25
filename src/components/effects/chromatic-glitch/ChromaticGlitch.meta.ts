import type { ComponentMeta } from "@/types/component";

export const chromaticGlitchMeta: ComponentMeta = {
  id: "chromatic-glitch",
  name: "Chromatic Glitch",
  description: "Splits any content into two colours, then tears slices out of it now and then.",
  category: "effects",
  tags: ["glitch", "rgb", "text", "cyber", "css"],
  engine: "css",
  difficulty: "medium",
  status: "stable",
  performance: "light",
  mobile: "full",
  reducedMotion: true,
  dependencies: [],
  featured: true,
  props: [
    { name: "speed", type: "number", default: "5", description: "Seconds for one cycle." },
    { name: "intensity", type: "number", default: "1" },
    { name: "disabled", type: "boolean", default: "false" },
  ],
};
