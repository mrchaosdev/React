import type { ComponentMeta } from "@/types/component";

export const cardMeta: ComponentMeta = {
  id: "card",
  name: "Card",
  description:
    "Base surface card with a padding scale, glass mode and an interactive lift.",
  category: "card",
  tags: ["card", "surface", "glass"],
  engine: "css",
  difficulty: "easy",
  status: "stable",
  performance: "light",
  mobile: "full",
  reducedMotion: true,
  dependencies: [],
  props: [
    { name: "padding", type: '"none" | "sm" | "md" | "lg"', default: '"md"' },
    { name: "interactive", type: "boolean", default: "false" },
    { name: "glass", type: "boolean", default: "false" },
  ],
};
