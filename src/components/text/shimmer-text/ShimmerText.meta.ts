import type { ComponentMeta } from "@/types/component";

export const shimmerTextMeta: ComponentMeta = {
  id: "shimmer-text",
  name: "Shimmer Text",
  description:
    "Muted text with a highlight sweeping across it — ideal for pending or teaser states.",
  category: "text",
  tags: ["text", "shimmer", "shine", "loading", "css"],
  engine: "css",
  difficulty: "easy",
  status: "stable",
  performance: "light",
  mobile: "full",
  reducedMotion: true,
  dependencies: [],
  props: [
    { name: "children", type: "ReactNode", description: "The text to render." },
    { name: "speed", type: "number", default: "2.6", description: "Seconds per sweep." },
    { name: "color", type: "string", default: "var(--muted)" },
    { name: "shineColor", type: "string", default: "var(--foreground)" },
    { name: "spread", type: "number", default: "30", description: "Width of the highlight band, in %." },
  ],
};
