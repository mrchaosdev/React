import type { ComponentMeta } from "@/types/component";

export const accordionGalleryMeta: ComponentMeta = {
  id: "accordion-gallery",
  name: "Accordion Gallery",
  description:
    "Panels expand on hover or focus, revealing parallax imagery and a caption — arrow keys move focus between panels.",
  category: "media",
  tags: ["gallery", "accordion", "parallax", "image", "gsap", "hover"],
  engine: "gsap",
  difficulty: "hard",
  status: "stable",
  performance: "medium",
  mobile: "reduced",
  reducedMotion: true,
  dependencies: ["gsap"],
  featured: true,
  inspiredBy: ["React Bits — AccordionGallery"],
  props: [
    { name: "items", type: "{ image, label, link?, alt? }[]" },
    { name: "defaultIndex", type: "number", default: "2" },
    { name: "height", type: "number", default: "460" },
    { name: "expandRatio", type: "number", default: "0.52", description: "Share of the row the active panel claims, 0.2–0.9." },
    { name: "orientation", type: '"horizontal" | "vertical"', default: "horizontal" },
    { name: "parallax", type: "number", default: "0.5" },
    { name: "tilt", type: "number", default: "8" },
    { name: "trigger", type: '"hover" | "click"', default: "hover" },
    { name: "showLabels", type: "boolean", default: "true" },
    { name: "grayscale", type: "boolean", default: "true" },
  ],
  notes: [
    "One GSAP timeline per active-index change, every tween starting at time 0 — flex-grow, the 3D tilt, media parallax/grayscale (via --ag-gray/--ag-dim custom properties GSAP animates directly) and the label fade all land together regardless of how they're individually eased.",
    "Below 520px it collapses to a stacked list with panels pinned to a fixed min-height and no 3D tilt — a horizontal accordion of tall thin slivers doesn't fit a phone width.",
    "Default items are generated gradient placeholders (no network image dependency) — pass real photos via the items prop.",
  ],
};
