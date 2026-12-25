import type { ComponentMeta } from "@/types/component";

export const prismaticBorderMeta: ComponentMeta = {
  id: "prismatic-border",
  name: "Prismatic Border",
  description: "Flat bands of colour that travel around the edge of a card.",
  category: "effects",
  tags: ["border", "gradient", "glow", "card", "css"],
  engine: "css",
  difficulty: "easy",
  status: "stable",
  performance: "light",
  mobile: "full",
  reducedMotion: true,
  dependencies: [],
  featured: true,
  props: [
    { name: "width", type: "number", default: "7", description: "Thickness of the edge in px." },
    { name: "speed", type: "number", default: "6", description: "Seconds for one cycle." },
    { name: "intensity", type: "number", default: "1", description: "Gradient opacity." },
    { name: "radius", type: "number", default: "24", description: "Border radius in px." },
    { name: "disabled", type: "boolean", default: "false" },
  ],
};
