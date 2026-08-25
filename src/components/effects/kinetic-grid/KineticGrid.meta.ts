import type { ComponentMeta } from "@/types/component";

export const kineticGridMeta: ComponentMeta = {
  id: "kinetic-grid",
  name: "Kinetic Grid",
  description: "A CSS perspective grid tunnel with layered moving planes for cyber-style hero panels.",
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
    { name: "speed", type: "number", default: "12" },
    { name: "intensity", type: "number", default: "0.85" },
    { name: "disabled", type: "boolean", default: "false" },
  ],
};
