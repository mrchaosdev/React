import type { ComponentMeta } from "@/types/component";

export const hologramCardMeta: ComponentMeta = {
  id: "hologram-card",
  name: "Hologram Card",
  description: "A high-impact holographic wrapper with grid glare, chromatic shine and animated bloom.",
  category: "effects",
  tags: ["hologram", "card", "glare", "grid", "css"],
  engine: "css",
  difficulty: "medium",
  status: "stable",
  performance: "light",
  mobile: "full",
  reducedMotion: true,
  dependencies: [],
  featured: true,
  props: [
    { name: "speed", type: "number", default: "9" },
    { name: "intensity", type: "number", default: "0.9" },
    { name: "disabled", type: "boolean", default: "false" },
  ],
};
