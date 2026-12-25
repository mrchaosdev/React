import type { ComponentMeta } from "@/types/component";

export const orbitalGlowMeta: ComponentMeta = {
  id: "orbital-glow",
  name: "Orbital Glow",
  description: "Two lights circle the content and pass in front of it, then behind it.",
  category: "effects",
  tags: ["glow", "orb", "ambient", "surface", "css"],
  engine: "css",
  difficulty: "easy",
  status: "stable",
  performance: "light",
  mobile: "full",
  reducedMotion: true,
  dependencies: [],
  featured: true,
  props: [
    { name: "speed", type: "number", default: "8", description: "Seconds for one cycle." },
    { name: "intensity", type: "number", default: "0.9", description: "Orb opacity." },
    { name: "color", type: "string", default: "var(--primary)" },
    { name: "secondaryColor", type: "string", default: "var(--secondary)" },
    { name: "disabled", type: "boolean", default: "false" },
  ],
};
