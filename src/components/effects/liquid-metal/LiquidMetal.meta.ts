import type { ComponentMeta } from "@/types/component";

export const liquidMetalMeta: ComponentMeta = {
  id: "liquid-metal",
  name: "Liquid Metal",
  description: "A glossy animated metallic text effect with flowing highlights and chromatic reflections.",
  category: "effects",
  tags: ["text", "metal", "chrome", "gradient", "css"],
  engine: "css",
  difficulty: "easy",
  status: "stable",
  performance: "light",
  mobile: "full",
  reducedMotion: true,
  dependencies: [],
  featured: true,
  props: [
    { name: "text", type: "string" },
    { name: "speed", type: "number", default: "5" },
    { name: "intensity", type: "number", default: "1" },
    { name: "disabled", type: "boolean", default: "false" },
  ],
};
