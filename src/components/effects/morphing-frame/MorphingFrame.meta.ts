import type { ComponentMeta } from "@/types/component";

export const morphingFrameMeta: ComponentMeta = {
  id: "morphing-frame",
  name: "Morphing Frame",
  description: "Soft animated blob frame wrapper for images and profile cards.",
  category: "effects",
  tags: ["blob", "frame", "morph", "image", "css"],
  engine: "css",
  difficulty: "medium",
  status: "stable",
  performance: "light",
  mobile: "full",
  reducedMotion: true,
  dependencies: [],
  featured: true,
  props: [
    { name: "speed", type: "number", default: "8" },
    { name: "intensity", type: "number", default: "1" },
    { name: "disabled", type: "boolean", default: "false" },
  ],
};
