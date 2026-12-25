import type { ComponentMeta } from "@/types/component";

export const kineticGridMeta: ComponentMeta = {
  id: "kinetic-grid",
  name: "Kinetic Grid",
  description: "A sheet of tiles that swell one after another, so a wave crosses the panel.",
  category: "effects",
  tags: ["grid", "cyber", "perspective", "tunnel", "css"],
  engine: "css",
  difficulty: "medium",
  status: "stable",
  performance: "light",
  mobile: "full",
  reducedMotion: true,
  dependencies: [],
  featured: true,
  props: [
    { name: "columns", type: "number", default: "12" },
    { name: "rows", type: "number", default: "8" },
    { name: "speed", type: "number", default: "5", description: "Seconds for one cycle." },
    { name: "intensity", type: "number", default: "1" },
    { name: "disabled", type: "boolean", default: "false" },
  ],
};
