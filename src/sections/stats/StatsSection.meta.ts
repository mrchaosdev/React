import type { SectionMeta } from "@/registry/sections";

export const statsSectionMeta: SectionMeta = {
  id: "stats-section",
  name: "Stats Section",
  description:
    "Four counters in a glowing bordered strip, each counting up as it enters view.",
  group: "stats",
  tags: ["stats", "metrics", "counter", "numbers"],
  uses: ["count-up", "glow-border", "reveal"],
};
