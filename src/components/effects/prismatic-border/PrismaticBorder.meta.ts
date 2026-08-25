import type { ComponentMeta } from "@/types/component";

export const prismaticBorderMeta: ComponentMeta = {
  id: "prismatic-border",
  name: "Prismatic Border",
  description:
    "An animated chromatic border wrapper powered by a rotating conic gradient and isolated CSS.",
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
    { name: "speed", type: "number", default: "8", description: "Seconds per rotation." },
    { name: "intensity", type: "number", default: "1", description: "Gradient opacity." },
    { name: "radius", type: "number", default: "24", description: "Border radius in px." },
    { name: "disabled", type: "boolean", default: "false" },
  ],
  notes: ["Uses one animated pseudo-element and supports reduced motion."],
};
