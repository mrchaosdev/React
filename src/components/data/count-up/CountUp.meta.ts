import type { ComponentMeta } from "@/types/component";

export const countUpMeta: ComponentMeta = {
  id: "count-up",
  name: "Count Up",
  description:
    "Number that animates from one value to another when it enters the viewport. Intl formatting built in.",
  category: "data",
  tags: ["counter", "number", "stats", "scroll"],
  engine: "motion",
  difficulty: "easy",
  status: "stable",
  performance: "light",
  mobile: "full",
  reducedMotion: true,
  dependencies: ["motion"],
  props: [
    { name: "to", type: "number" },
    { name: "from", type: "number", default: "0" },
    { name: "duration", type: "number", default: "1.6" },
    { name: "decimals", type: "number", default: "0" },
    { name: "prefix", type: "string" },
    { name: "suffix", type: "string" },
    { name: "separator", type: "boolean", default: "true" },
  ],
  a11y: ["Jumps straight to the final value under reduced motion."],
  notes: ["tabular-nums keeps the width from jittering while counting."],
};
