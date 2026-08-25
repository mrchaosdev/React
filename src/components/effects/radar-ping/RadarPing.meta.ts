import type { ComponentMeta } from "@/types/component";

export const radarPingMeta: ComponentMeta = {
  id: "radar-ping",
  name: "Radar Ping",
  description: "Radar scanner sweep with concentric targeting rings.",
  category: "effects",
  tags: ["radar", "scanner", "sweep", "ping", "css"],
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
