import type { ComponentMeta } from "@/types/component";

export const energyFieldMeta: ComponentMeta = {
  id: "energy-field",
  name: "Energy Field",
  description: "Animated energy border with electric corner flares.",
  category: "effects",
  tags: ["energy", "border", "electric", "glow", "css"],
  engine: "css",
  difficulty: "medium",
  status: "stable",
  performance: "light",
  mobile: "full",
  reducedMotion: true,
  dependencies: [],
  featured: true,
  props: [
    { name: "speed", type: "number", default: "8" },
    { name: "intensity", type: "number", default: "1" },
    { name: "disabled", type: "boolean", default: "false" },
  ],
};
