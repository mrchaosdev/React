import type { ComponentMeta } from "@/types/component";

export const gradientTextMeta: ComponentMeta = {
  id: "gradient-text",
  name: "Gradient Text",
  description:
    "Animated background-clip gradient headline. Zero JS, theme colours by default.",
  category: "text",
  tags: ["text", "gradient", "css", "headline"],
  engine: "css",
  difficulty: "easy",
  status: "stable",
  performance: "light",
  mobile: "full",
  reducedMotion: true,
  dependencies: [],
  featured: true,
  props: [
    { name: "children", type: "ReactNode", description: "The text to render." },
    { name: "colors", type: "string[]", default: "[primary, secondary, accent]" },
    { name: "speed", type: "number", default: "6", description: "Seconds per loop." },
    { name: "animate", type: "boolean", default: "true" },
    { name: "angle", type: "number", default: "110" },
  ],
  a11y: [
    "Text stays selectable and readable by screen readers",
    "The global reduced-motion rule freezes the pan",
  ],
};
