import type { ComponentMeta } from "@/types/component";

export const lineSidebarMeta: ComponentMeta = {
  id: "line-sidebar",
  name: "Line Sidebar",
  description:
    "Static list navigation with a cursor-proximity effect — nearby items shift right, brighten toward the accent colour and grow their tick marker.",
  category: "navigation",
  tags: ["navigation", "sidebar", "list", "proximity", "cursor", "hover"],
  engine: "css",
  difficulty: "medium",
  status: "stable",
  performance: "light",
  mobile: "reduced",
  reducedMotion: true,
  dependencies: [],
  featured: true,
  inspiredBy: ["React Bits — LineSidebar"],
  props: [
    { name: "items", type: "string[]" },
    { name: "accentColor", type: "string", default: "#a855f7" },
    { name: "textColor", type: "string", default: "#c4c4c4" },
    { name: "markerColor", type: "string", default: "#6c6c6c" },
    { name: "showIndex", type: "boolean", default: "true" },
    { name: "showMarker", type: "boolean", default: "true" },
    { name: "proximityRadius", type: "number", default: "100", description: "Pixels from the pointer an item still reacts within." },
    { name: "maxShift", type: "number", default: "30" },
    { name: "falloff", type: '"linear" | "smooth" | "sharp"', default: "smooth" },
    { name: "smoothing", type: "number", default: "100", description: "Exponential-smoothing time constant, ms." },
    { name: "defaultActive", type: "number | null" },
    { name: "onItemClick", type: "(index: number, label: string) => void" },
  ],
  notes: [
    "One --effect custom property per item, eased toward its target every frame with frame-rate-independent exponential smoothing — colour, shift and tick scale all read the same value, so nothing staggers across separate transitions.",
    "The upstream React Bits version renders the between-item ticks as ::after pseudo-elements gated by :not(:last-child) plus a modifier class; ported here as a real sibling span instead of chaining arbitrary [&:not(:last-child)]:after: variants for something this conditional.",
  ],
  a11y: [
    "Items are plain <li> with onClick — wire onItemClick to real navigation (router Link, anchor) for keyboard and screen-reader users; this component only owns the hover/proximity visuals.",
  ],
};
