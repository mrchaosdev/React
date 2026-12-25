import type { ComponentMeta } from "@/types/component";

export const radarPingMeta: ComponentMeta = {
  id: "radar-ping",
  name: "Radar Ping",
  description: "A radar scope. Each contact lights up as the arm crosses its bearing.",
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
    { name: "contacts", type: "RadarContact[]", description: "Each has a bearing in degrees from the top, a range from 0 to 1 and an optional label." },
    { name: "speed", type: "number", default: "5", description: "Seconds for one cycle." },
    { name: "intensity", type: "number", default: "1" },
    { name: "disabled", type: "boolean", default: "false" },
  ],
};
