import type { ComponentMeta } from "@/types/component";

export const animatedGradientMeta: ComponentMeta = {
  id: "animated-gradient",
  name: "Animated Gradient",
  description:
    "Moving gradient in three flavours: panning linear, rotating conic, or a soft mesh of blobs.",
  category: "background",
  tags: ["gradient", "mesh", "conic", "hero", "css"],
  engine: "css",
  difficulty: "easy",
  status: "stable",
  performance: "light",
  mobile: "full",
  reducedMotion: true,
  dependencies: [],
  props: [
    { name: "variant", type: '"linear" | "conic" | "mesh"', default: '"mesh"' },
    { name: "colors", type: "string[]", default: "[primary, secondary, accent]" },
    { name: "speed", type: "number", default: "12", description: "Seconds per cycle." },
    { name: "opacity", type: "number", default: "0.7" },
    { name: "blur", type: "number", default: "0" },
  ],
  notes: ["Mesh mode animates transform only; linear animates background-position; conic turns a square inside a clipped frame, so it fills any shape."],
};
