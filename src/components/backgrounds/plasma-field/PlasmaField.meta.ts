import type { ComponentMeta } from "@/types/component";

export const plasmaFieldMeta: ComponentMeta = {
  id: "plasma-field",
  name: "Plasma Field",
  description: "A shader-like animated plasma background built only with layered CSS gradients.",
  category: "background",
  tags: ["plasma", "gradient", "shader", "background", "css"],
  engine: "css",
  difficulty: "medium",
  status: "stable",
  performance: "light",
  mobile: "full",
  reducedMotion: true,
  dependencies: [],
  featured: true,
  props: [
    { name: "speed", type: "number", default: "14" },
    { name: "intensity", type: "number", default: "0.95" },
    { name: "disabled", type: "boolean", default: "false" },
  ],
};
