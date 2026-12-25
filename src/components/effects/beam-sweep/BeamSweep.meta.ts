import type { ComponentMeta } from "@/types/component";

export const beamSweepMeta: ComponentMeta = {
  id: "beam-sweep",
  name: "Beam Sweep",
  description: "A bar of light that crosses a picture or card and brightens what it passes over.",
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
    { name: "speed", type: "number", default: "4", description: "Seconds for one cycle." },
    { name: "intensity", type: "number", default: "1" },
    { name: "disabled", type: "boolean", default: "false" },
  ],
};
