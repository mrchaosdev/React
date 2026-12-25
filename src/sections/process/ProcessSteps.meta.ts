import type { SectionMeta } from "@/registry/sections";

export const processStepsMeta: SectionMeta = {
  id: "process-steps",
  name: "Process Steps",
  description:
    "Numbered how-it-works rows, each ending in a copyable line.",
  group: "features",
  tags: ["process", "how-it-works", "steps", "copy"],
  uses: ["container"],
};
