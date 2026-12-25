import type { SectionMeta } from "@/registry/sections";

export const heroAuroraMeta: SectionMeta = {
  id: "hero-aurora",
  name: "Hero Aurora",
  description:
    "Left-aligned hero over faint aurora light: split-text headline, two linked CTAs and an optional stats row.",
  group: "hero",
  tags: ["hero", "aurora", "split-text", "launch"],
  uses: ["aurora", "split-text", "blur-text", "magnetic", "button"],
};
