import type { ComponentMeta } from "@/types/component";

export const neonRingsMeta: ComponentMeta = {
  id: "neon-rings",
  name: "Neon Rings",
  description: "Three neon tubes around the content that flicker on one after another.",
  category: "effects",
  tags: ["rings", "pulse", "neon", "glow", "css"],
  engine: "css",
  difficulty: "medium",
  status: "stable",
  performance: "light",
  mobile: "full",
  reducedMotion: true,
  dependencies: [],
  featured: true,
  props: [
    { name: "speed", type: "number", default: "7", description: "Seconds for one cycle." },
    { name: "intensity", type: "number", default: "1" },
    { name: "disabled", type: "boolean", default: "false" },
  ],
};
