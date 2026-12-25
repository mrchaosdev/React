import type { SectionMeta } from "@/registry/sections";

export const featureWalkthroughMeta: SectionMeta = {
  id: "feature-walkthrough",
  name: "Feature Walkthrough",
  description:
    "Scrolling steps beside a pinned live visual that follows the step being read.",
  group: "features",
  tags: ["features", "sticky", "scroll", "walkthrough"],
  uses: ["dot-grid", "particles", "image-compare", "container"],
};
