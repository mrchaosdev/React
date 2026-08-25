import type { ComponentMeta } from "@/types/component";

export const neonRingsMeta: ComponentMeta = {
  id: "neon-rings",
  name: "Neon Rings",
  description: "Pulsing concentric neon rings for badges, avatars and hero ornaments.",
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
    { name: "speed", type: "number", default: "8" },
    { name: "intensity", type: "number", default: "1" },
    { name: "disabled", type: "boolean", default: "false" },
  ],
};
