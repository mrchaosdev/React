import type { ComponentMeta } from "@/types/component";

export const beamSweepMeta: ComponentMeta = {
  id: "beam-sweep",
  name: "Beam Sweep",
  description: "A cinematic diagonal beam sweep overlay for cards and buttons.",
  category: "effects",
  tags: ["beam", "shine", "overlay", "card", "css"],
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
