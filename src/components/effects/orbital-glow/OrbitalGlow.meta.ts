import type { ComponentMeta } from "@/types/component";

export const orbitalGlowMeta: ComponentMeta = {
  id: "orbital-glow",
  name: "Orbital Glow",
  description:
    "A lightweight ambient glow wrapper with two blurred color orbs orbiting behind the content.",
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
    { name: "speed", type: "number", default: "10", description: "Base orbit duration in seconds." },
    { name: "intensity", type: "number", default: "0.9", description: "Orb opacity." },
    { name: "color", type: "string", default: "var(--primary)" },
    { name: "secondaryColor", type: "string", default: "var(--secondary)" },
    { name: "disabled", type: "boolean", default: "false" },
  ],
  notes: ["CSS-only ambient motion. Good for hero panels, cards and CTAs."],
};
