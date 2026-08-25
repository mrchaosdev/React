import type { ComponentMeta } from "@/types/component";

export const floatingRailMeta: ComponentMeta = {
  id: "floating-rail",
  name: "Floating Rail",
  description: "A compact floating icon rail that expands into labelled navigation on hover or keyboard focus.",
  category: "navigation",
  tags: ["sidebar", "rail", "floating", "expand", "icons"],
  engine: "motion",
  difficulty: "medium",
  status: "stable",
  performance: "light",
  mobile: "reduced",
  reducedMotion: true,
  dependencies: ["motion"],
  featured: true,
  props: [
    { name: "items", type: "FloatingRailItem[]" },
    { name: "footerItems", type: "FloatingRailItem[]" },
    { name: "brand", type: "ReactNode" },
    { name: "profile", type: "ReactNode" },
    { name: "defaultExpanded", type: "boolean", default: "false" },
    { name: "expandOnHover", type: "boolean", default: "true" },
    { name: "onChange", type: "(id: string) => void" },
  ],
};
