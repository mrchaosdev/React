import type { ComponentMeta } from "@/types/component";

export const scanlineOverlayMeta: ComponentMeta = {
  id: "scanline-overlay",
  name: "Scanline Overlay",
  description: "Makes any picture look like an old television: lines, colour grille and a rolling bar.",
  category: "effects",
  tags: ["crt", "terminal", "overlay", "scanline", "css"],
  engine: "css",
  difficulty: "easy",
  status: "stable",
  performance: "light",
  mobile: "full",
  reducedMotion: true,
  dependencies: [],
  featured: true,
  props: [
    { name: "speed", type: "number", default: "6", description: "Seconds for one cycle." },
    { name: "intensity", type: "number", default: "0.9", description: "Overlay opacity multiplier." },
    { name: "color", type: "string", default: "var(--primary)" },
    { name: "disabled", type: "boolean", default: "false" },
  ],
};
