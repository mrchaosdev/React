import type { ComponentMeta } from "@/types/component";

export const rotatingWordsMeta: ComponentMeta = {
  id: "rotating-words",
  name: "Rotating Words",
  description:
    "In-place word swap with slide, 3D flip or blur transitions. The classic headline trick.",
  category: "text",
  tags: ["text", "morph", "loop", "headline"],
  engine: "motion",
  difficulty: "easy",
  status: "stable",
  performance: "light",
  mobile: "full",
  reducedMotion: true,
  dependencies: ["motion"],
  props: [
    { name: "words", type: "string[]" },
    { name: "interval", type: "number", default: "2.2", description: "Seconds per word." },
    { name: "mode", type: '"slide" | "flip" | "blur"', default: '"slide"' },
    { name: "direction", type: '"up" | "down"', default: '"up"' },
  ],
  a11y: ["Shows only the first word under reduced motion so nothing moves."],
};
