import type { ComponentMeta } from "@/types/component";

export const depthLinesMeta: ComponentMeta = {
  id: "depth-lines",
  name: "Depth Lines",
  description: "Comic-book speed lines that burst from the middle of a picture.",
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
    { name: "speed", type: "number", default: "1.2", description: "Seconds for six redraws. Below 0.6 it flickers too fast to be comfortable." },
    { name: "intensity", type: "number", default: "1" },
    { name: "disabled", type: "boolean", default: "false" },
  ],
};
