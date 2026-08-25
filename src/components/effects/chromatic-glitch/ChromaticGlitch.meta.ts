import type { ComponentMeta } from "@/types/component";

export const chromaticGlitchMeta: ComponentMeta = {
  id: "chromatic-glitch",
  name: "Chromatic Glitch",
  description: "RGB split glitch wrapper for headings and labels.",
  category: "effects",
  tags: ["glitch", "rgb", "text", "cyber", "css"],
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
