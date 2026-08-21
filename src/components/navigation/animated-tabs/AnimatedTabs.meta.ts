import type { ComponentMeta } from "@/types/component";

export const animatedTabsMeta: ComponentMeta = {
  id: "animated-tabs",
  name: "Animated Tabs",
  description:
    "Tab row with a sliding active indicator, built from a shared layoutId. Pill or underline variant, controlled or uncontrolled.",
  category: "navigation",
  tags: ["tabs", "navigation", "indicator", "layout"],
  engine: "motion",
  difficulty: "easy",
  status: "stable",
  performance: "light",
  mobile: "full",
  reducedMotion: true,
  dependencies: ["motion"],
  featured: true,
  props: [
    { name: "tabs", type: "{ id: string; label: string }[]" },
    { name: "value", type: "string", description: "Controlled active tab id." },
    { name: "defaultValue", type: "string", description: "Uncontrolled initial tab." },
    { name: "onChange", type: "(id: string) => void" },
    { name: "variant", type: '"pill" | "underline"', default: '"pill"' },
  ],
  a11y: ["role=tablist / role=tab with aria-selected."],
  notes: ["The indicator uses layoutId, so Motion computes the slide — no manual position math."],
};
