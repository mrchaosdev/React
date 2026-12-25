import type { ComponentMeta } from "@/types/component";

export const morphingFrameMeta: ComponentMeta = {
  id: "morphing-frame",
  name: "Morphing Frame",
  description: "Cuts a picture to a soft shape that keeps changing, with a flat colour trailing behind it.",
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
    { name: "speed", type: "number", default: "9", description: "Seconds for one cycle." },
    { name: "intensity", type: "number", default: "1" },
    { name: "disabled", type: "boolean", default: "false" },
  ],
};
