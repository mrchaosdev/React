import type { ComponentMeta } from "@/types/component";

export const shineMeta: ComponentMeta = {
  id: "shine",
  name: "Shine",
  description:
    "Diagonal light sweep across any surface, on hover or on a loop.",
  category: "effects",
  tags: ["shine", "hover", "gloss", "card", "css"],
  engine: "css",
  difficulty: "easy",
  status: "stable",
  performance: "light",
  mobile: "reduced",
  reducedMotion: true,
  dependencies: [],
  props: [
    { name: "children", type: "ReactNode", description: "The element to wrap." },
    { name: "mode", type: '"hover" | "loop"', default: '"hover"' },
    { name: "duration", type: "number", default: "1.1", description: "Seconds per sweep." },
    { name: "color", type: "string" },
    { name: "angle", type: "number", default: "115" },
    { name: "width", type: "number", default: "28", description: "Band width, in %." },
  ],
};
