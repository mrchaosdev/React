import type { ComponentMeta } from "@/types/component";

export const glassOrbitMeta: ComponentMeta = {
  id: "glass-orbit",
  name: "Glass Orbit",
  description: "Two glass lenses circle over the content and blur what is behind them.",
  category: "effects",
  tags: ["glass", "orbit", "dots", "motion", "css"],
  engine: "css",
  difficulty: "medium",
  status: "stable",
  performance: "light",
  mobile: "full",
  reducedMotion: true,
  dependencies: [],
  featured: true,
  props: [
    { name: "speed", type: "number", default: "12", description: "Seconds for one cycle." },
    { name: "intensity", type: "number", default: "1" },
    { name: "disabled", type: "boolean", default: "false" },
  ],
};
