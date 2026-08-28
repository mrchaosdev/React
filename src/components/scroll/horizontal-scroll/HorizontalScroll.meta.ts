import type { ComponentMeta } from "@/types/component";

export const horizontalScrollMeta: ComponentMeta = {
  id: "horizontal-scroll",
  name: "Horizontal Scroll",
  description: "A pinned gallery that converts a contained vertical scroll into smooth horizontal travel with progress feedback.",
  category: "scroll",
  tags: ["scroll", "horizontal", "gallery", "sticky", "portfolio"],
  engine: "motion",
  difficulty: "medium",
  status: "stable",
  performance: "light",
  mobile: "reduced",
  reducedMotion: true,
  dependencies: ["motion"],
  featured: true,
  props: [
    { name: "children", type: "ReactNode", description: "The panels to scroll through." },
    { name: "children", type: "ReactNode" },
    { name: "height", type: "number", default: "460" },
    { name: "scrollDistance", type: "number", default: "2.4" },
    { name: "cardWidth", type: "number", default: "380" },
    { name: "gap", type: "number", default: "20" },
    { name: "showProgress", type: "boolean", default: "true" },
  ],
};
