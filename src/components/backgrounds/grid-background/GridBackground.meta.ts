import type { ComponentMeta } from "@/types/component";

export const gridBackgroundMeta: ComponentMeta = {
  id: "grid-background",
  name: "Grid Background",
  description:
    "Repeating line grid with a radial fade and an optional one-cell drift. Two gradients, nothing else.",
  category: "background",
  tags: ["grid", "lines", "hero", "css", "technical"],
  engine: "css",
  difficulty: "easy",
  status: "stable",
  performance: "light",
  mobile: "full",
  reducedMotion: true,
  dependencies: [],
  featured: true,
  props: [
    { name: "size", type: "number", default: "40", description: "Cell size in px." },
    { name: "color", type: "string", default: "var(--border)" },
    { name: "lineWidth", type: "number", default: "1" },
    { name: "fade", type: "boolean", default: "true" },
    { name: "animate", type: "boolean", default: "false" },
    { name: "speed", type: "number", default: "12" },
  ],
};
