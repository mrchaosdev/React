import type { ComponentMeta } from "@/types/component";

export const blurTextMeta: ComponentMeta = {
  id: "blur-text",
  name: "Blur Text",
  description:
    "Words or characters resolve out of a blur as they enter the viewport.",
  category: "text",
  tags: ["text", "blur", "reveal", "scroll"],
  engine: "motion",
  difficulty: "easy",
  status: "stable",
  performance: "light",
  mobile: "full",
  reducedMotion: true,
  dependencies: ["motion"],
  featured: true,
  props: [
    { name: "text", type: "string" },
    { name: "by", type: '"char" | "word"', default: '"word"' },
    { name: "blur", type: "number", default: "10", description: "Start blur radius in px." },
    { name: "stagger", type: "number", default: "0.05" },
    { name: "direction", type: '"up" | "down"', default: '"up"' },
  ],
  notes: ["filter: blur is GPU-cheap at these radii but avoid values above ~20px on long paragraphs."],
};
