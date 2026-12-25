import type { ComponentMeta } from "@/types/component";

export const energyFieldMeta: ComponentMeta = {
  id: "energy-field",
  name: "Energy Field",
  description: "An outline that crackles like an electric arc, bent by an SVG noise filter.",
  category: "effects",
  tags: ["energy", "border", "electric", "glow", "css"],
  engine: "css",
  difficulty: "medium",
  status: "stable",
  performance: "medium",
  mobile: "full",
  reducedMotion: true,
  dependencies: [],
  featured: true,
  props: [
    { name: "radius", type: "number", default: "20", description: "Corner radius in px." },
    { name: "speed", type: "number", default: "1", description: "Seconds before the noise repeats." },
    { name: "intensity", type: "number", default: "1" },
    { name: "disabled", type: "boolean", default: "false" },
  ],
};
