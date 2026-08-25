import type { ComponentMeta } from "@/types/component";

export const signalWavesMeta: ComponentMeta = {
  id: "signal-waves",
  name: "Signal Waves",
  description: "Broadcast-style signal rings expanding from the center.",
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
    { name: "speed", type: "number", default: "8" },
    { name: "intensity", type: "number", default: "1" },
    { name: "disabled", type: "boolean", default: "false" },
  ],
};
