import type { SectionMeta } from "@/registry/sections";

export const statsSectionMeta: SectionMeta = {
  id: "stats-section",
  name: "Stats Section",
  description:
    "One large lead figure beside a ruled list of the rest, counting up on view.",
  group: "stats",
  tags: ["stats", "metrics", "counter", "numbers"],
  uses: ["count-up", "container"],
};
