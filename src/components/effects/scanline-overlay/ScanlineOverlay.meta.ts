import type { ComponentMeta } from "@/types/component";

export const scanlineOverlayMeta: ComponentMeta = {
  id: "scanline-overlay",
  name: "Scanline Overlay",
  description:
    "A CRT-style overlay with fine scanlines and a slow vertical light sweep for terminal surfaces.",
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
    { name: "speed", type: "number", default: "7", description: "Seconds per sweep." },
    { name: "intensity", type: "number", default: "0.5", description: "Overlay opacity multiplier." },
    { name: "color", type: "string", default: "var(--primary)" },
    { name: "disabled", type: "boolean", default: "false" },
  ],
  notes: ["Best on dark surfaces. Uses pseudo-elements so children stay clean."],
};
