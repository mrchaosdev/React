import type { ComponentMeta } from "@/types/component";

export const pixelBurstMeta: ComponentMeta = {
  id: "pixel-burst",
  name: "Pixel Burst",
  description: "Pixel particles bursting from the surface on hover.",
  category: "effects",
  tags: ["pixel", "burst", "hover", "particles", "css"],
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
