import type { ComponentMeta } from "@/types/component";

export const auroraMeta: ComponentMeta = {
  id: "aurora",
  name: "Aurora",
  description:
    "Three blurred colour fields drifting over each other, with optional grain to kill banding. No WebGL.",
  category: "background",
  tags: ["aurora", "gradient", "hero", "blur", "css"],
  engine: "css",
  difficulty: "easy",
  status: "stable",
  performance: "medium",
  mobile: "full",
  reducedMotion: true,
  dependencies: [],
  featured: true,
  props: [
    { name: "colors", type: "[string, string, string]", default: "[primary, secondary, accent]" },
    { name: "speed", type: "number", default: "18", description: "Seconds per drift cycle." },
    { name: "intensity", type: "number", default: "0.55" },
    { name: "blur", type: "number", default: "80" },
    { name: "grain", type: "boolean", default: "true" },
  ],
  notes: [
    "A large blur radius is the only real cost here — drop it to about 50px on low-end phones.",
    "Blueprint rule respected: a gradient does not get to pull in Three.js.",
  ],
};
