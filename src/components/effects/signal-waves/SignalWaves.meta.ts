import type { ComponentMeta } from "@/types/component";

export const signalWavesMeta: ComponentMeta = {
  id: "signal-waves",
  name: "Signal Waves",
  description: "Wide rings that leave one point at an even pace, from any corner you pick.",
  category: "effects",
  tags: ["signal", "waves", "ping", "radar", "css"],
  engine: "css",
  difficulty: "medium",
  status: "stable",
  performance: "light",
  mobile: "full",
  reducedMotion: true,
  dependencies: [],
  featured: true,
  props: [
    { name: "origin", type: "[string, string]", default: '["50%", "50%"]', description: "Where the rings start, as left and top." },
    { name: "count", type: "number", default: "5", description: "Rings on screen at once." },
    { name: "speed", type: "number", default: "6", description: "Seconds for one cycle." },
    { name: "intensity", type: "number", default: "1" },
    { name: "disabled", type: "boolean", default: "false" },
  ],
};
