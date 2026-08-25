import type { ComponentMeta } from "@/types/component";

export const glassOrbitMeta: ComponentMeta = {
  id: "glass-orbit",
  name: "Glass Orbit",
  description: "Glassmorphism orbital dots circling around any content block.",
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
    { name: "speed", type: "number", default: "8" },
    { name: "intensity", type: "number", default: "1" },
    { name: "disabled", type: "boolean", default: "false" },
  ],
};
