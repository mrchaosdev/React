import type { ComponentMeta } from "@/types/component";

export const progressBarMeta: ComponentMeta = {
  id: "progress-bar",
  name: "Progress Bar",
  description:
    "Determinate progress with a smoothed width transition, or an indeterminate sliding band for unknown durations.",
  category: "loader",
  tags: ["progress", "loading", "bar"],
  engine: "css",
  difficulty: "easy",
  status: "stable",
  performance: "light",
  mobile: "full",
  reducedMotion: false,
  dependencies: [],
  props: [
    { name: "value", type: "number", default: "0", description: "0–100. Ignored when indeterminate." },
    { name: "indeterminate", type: "boolean", default: "false" },
    { name: "height", type: "number", default: "6" },
    { name: "color", type: "string", description: "Any CSS background value." },
    { name: "speed", type: "number", default: "1.4", description: "Indeterminate sweep, seconds." },
  ],
  a11y: ["role=progressbar with aria-valuenow/min/max; omitted while indeterminate."],
  notes: ["Not gated by reduced motion — progress state is functional feedback, not decoration."],
};
