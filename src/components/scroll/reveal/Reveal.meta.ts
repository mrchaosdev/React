import type { ComponentMeta } from "@/types/component";

export const revealMeta: ComponentMeta = {
  id: "reveal",
  name: "Reveal",
  description:
    "Directional enter animation on scroll, with optional blur and scale. The default wrapper for section content.",
  category: "scroll",
  tags: ["scroll", "reveal", "fade", "enter", "stagger"],
  engine: "motion",
  difficulty: "easy",
  status: "stable",
  performance: "light",
  mobile: "full",
  reducedMotion: true,
  dependencies: ["motion"],
  featured: true,
  props: [
    { name: "children", type: "ReactNode", description: "The content to reveal." },
    { name: "direction", type: '"up" | "down" | "left" | "right" | "none"', default: '"up"' },
    { name: "distance", type: "number", default: "24" },
    { name: "delay", type: "number", default: "0" },
    { name: "blur", type: "number", default: "0" },
    { name: "once", type: "boolean", default: "true" },
    { name: "amount", type: "number", default: "0.25" },
  ],
  notes: ["Stagger a list by passing an increasing delay — no extra container needed."],
};
