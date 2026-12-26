import type { ComponentMeta } from "@/types/component";

export const glowBorderMeta: ComponentMeta = {
  id: "glow-border",
  name: "Glow Border",
  description:
    "Conic gradient border with a blurred halo behind it. Wraps any child, always-on or hover-only.",
  category: "effects",
  tags: ["glow", "border", "hover", "card"],
  engine: "css",
  difficulty: "easy",
  status: "stable",
  performance: "light",
  mobile: "full",
  reducedMotion: true,
  dependencies: [],
  featured: true,
  props: [
    { name: "children", type: "ReactNode", description: "The element to wrap." },
    { name: "color", type: "string", default: "var(--primary)" },
    { name: "secondaryColor", type: "string", default: "var(--secondary)" },
    { name: "width", type: "number", default: "1" },
    { name: "radius", type: "number", default: "14" },
    { name: "blur", type: "number", default: "18" },
    { name: "intensity", type: "number", default: "0.7", description: "Glow opacity, 0 to 1." },
    { name: "speed", type: "number", default: "0", description: "Seconds for one turn of the colours. 0 keeps them still." },
    { name: "hoverOnly", type: "boolean", default: "false" },
  ],
  notes: [
    "With speed at 0 only opacity animates, so the halo costs nothing while idle. Turning repaints the blur, so keep it to one or two on a page.",
    "Compose with Spotlight or Tilt for a full card treatment.",
  ],
};
