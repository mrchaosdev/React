import type { ComponentMeta } from "@/types/component";

export const shimmerButtonMeta: ComponentMeta = {
  id: "shimmer-button",
  name: "Shimmer Button",
  description:
    "Self-contained button with a rotating conic-gradient border — no wrapper effect needed.",
  category: "button",
  tags: ["button", "shimmer", "border", "gradient", "cta"],
  engine: "css",
  difficulty: "easy",
  status: "stable",
  performance: "light",
  mobile: "full",
  reducedMotion: true,
  dependencies: [],
  featured: true,
  props: [
    { name: "color", type: "string", default: "var(--primary)" },
    { name: "secondaryColor", type: "string", default: "var(--secondary)" },
    { name: "speed", type: "number", default: "3", description: "Seconds per lap." },
    { name: "background", type: "string", default: "var(--surface)" },
  ],
  notes: ["Reuses the chaos-beam-spin keyframe and --beam-angle @property already defined for BorderBeam."],
};
