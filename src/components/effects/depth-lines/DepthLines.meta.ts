import type { ComponentMeta } from "@/types/component";

export const depthLinesMeta: ComponentMeta = {
  id: "depth-lines",
  name: "Depth Lines",
  description: "Layered parallax line field for technical panels.",
  category: "effects",
  tags: ["lines", "depth", "parallax", "panel", "css"],
  engine: "css",
  difficulty: "medium",
  status: "stable",
  performance: "light",
  mobile: "full",
  reducedMotion: true,
  dependencies: [],
  featured: true,
  props: [
    { name: "speed", type: "number", default: "8" },
    { name: "intensity", type: "number", default: "1" },
    { name: "disabled", type: "boolean", default: "false" },
  ],
};
