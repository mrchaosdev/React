import type { ComponentMeta } from "@/types/component";

export const topographicLinesMeta: ComponentMeta = {
  id: "topographic-lines",
  name: "Topographic Lines",
  description: "Procedural terrain contours with layered elevation, film grain and a pointer-driven pressure ripple.",
  category: "background",
  tags: ["topographic", "terrain", "shader", "interactive", "webgl"],
  engine: "mixed",
  difficulty: "medium",
  status: "stable",
  performance: "medium",
  mobile: "reduced",
  reducedMotion: true,
  dependencies: ["ogl"],
  featured: true,
  props: [
    { name: "color", type: "string", default: '"#63f5bd"' },
    { name: "secondaryColor", type: "string", default: '"#4ea8ff"' },
    { name: "accentColor", type: "string", default: '"#f6cf68"' },
    { name: "speed", type: "number", default: "1" },
    { name: "intensity", type: "number", default: "0.9" },
    { name: "interactive", type: "boolean", default: "true" },
  ],
};
