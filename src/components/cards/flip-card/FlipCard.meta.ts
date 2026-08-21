import type { ComponentMeta } from "@/types/component";

export const flipCardMeta: ComponentMeta = {
  id: "flip-card",
  name: "Flip Card",
  description:
    "3D flip card — front and back positioned back-to-back with backface-visibility hidden. Hover or click, horizontal or vertical axis.",
  category: "card",
  tags: ["card", "flip", "3d", "hover", "reveal"],
  engine: "css",
  difficulty: "easy",
  status: "stable",
  performance: "light",
  mobile: "full",
  reducedMotion: true,
  dependencies: [],
  featured: true,
  props: [
    { name: "front", type: "ReactNode" },
    { name: "back", type: "ReactNode" },
    { name: "trigger", type: '"hover" | "click"', default: '"hover"' },
    { name: "direction", type: '"horizontal" | "vertical"', default: '"horizontal"' },
    { name: "duration", type: "number", default: "0.6" },
  ],
  notes: ["Under reduced motion the transition is removed — the card still swaps faces, it just does not spin."],
};
