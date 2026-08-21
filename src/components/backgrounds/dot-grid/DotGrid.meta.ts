import type { ComponentMeta } from "@/types/component";

export const dotGridMeta: ComponentMeta = {
  id: "dot-grid",
  name: "Dot Grid",
  description:
    "Dot field from a single radial gradient, with a static fade or a cursor-revealed mask.",
  category: "background",
  tags: ["dots", "grid", "cursor", "mask", "css"],
  engine: "css",
  difficulty: "easy",
  status: "stable",
  performance: "light",
  mobile: "full",
  reducedMotion: true,
  dependencies: [],
  featured: true,
  props: [
    { name: "size", type: "number", default: "22", description: "Spacing in px." },
    { name: "dotSize", type: "number", default: "1.2" },
    { name: "color", type: "string" },
    { name: "fade", type: "boolean", default: "true" },
    { name: "spotlight", type: "boolean", default: "false", description: "Reveal only around the pointer." },
  ],
  notes: ["Spotlight mode writes the pointer to CSS variables — no React render per move."],
};
