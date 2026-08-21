import type { ComponentMeta } from "@/types/component";

export const sparklineMeta: ComponentMeta = {
  id: "sparkline",
  name: "Sparkline",
  description:
    "Inline mini line chart with an optional gradient fill and end dot. Pure SVG, auto-scaled to the data range.",
  category: "data",
  tags: ["sparkline", "chart", "trend", "svg", "stats"],
  engine: "svg",
  difficulty: "easy",
  status: "stable",
  performance: "light",
  mobile: "full",
  reducedMotion: true,
  dependencies: [],
  featured: true,
  props: [
    { name: "data", type: "number[]" },
    { name: "width", type: "number", default: "120" },
    { name: "height", type: "number", default: "32" },
    { name: "color", type: "string", default: "var(--primary)" },
    { name: "strokeWidth", type: "number", default: "1.5" },
    { name: "fill", type: "boolean", default: "true" },
    { name: "dot", type: "boolean", default: "true" },
  ],
  a11y: ["role=img with an aria-label summarising the first and last value."],
  notes: ["No charting library — a trend line for a stat card does not need one."],
};
