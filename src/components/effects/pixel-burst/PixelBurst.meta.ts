import type { ComponentMeta } from "@/types/component";

export const pixelBurstMeta: ComponentMeta = {
  id: "pixel-burst",
  name: "Pixel Burst",
  description: "Throws square pixels from the point you click. They fly out, then fall.",
  category: "effects",
  tags: ["pixel", "burst", "hover", "particles", "css"],
  engine: "css",
  difficulty: "medium",
  status: "stable",
  performance: "light",
  mobile: "full",
  reducedMotion: true,
  dependencies: [],
  featured: true,
  props: [
    { name: "count", type: "number", default: "26", description: "Pixels in each burst." },
    { name: "speed", type: "number", default: "0.9", description: "Seconds one burst lasts." },
    { name: "intensity", type: "number", default: "1" },
    { name: "disabled", type: "boolean", default: "false" },
  ],
};
