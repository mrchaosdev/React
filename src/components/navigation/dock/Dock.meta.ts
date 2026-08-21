import type { ComponentMeta } from "@/types/component";

export const dockMeta: ComponentMeta = {
  id: "dock",
  name: "Dock",
  description:
    "macOS-style icon dock — items magnify based on distance from the pointer along the x axis.",
  category: "navigation",
  tags: ["dock", "navigation", "magnify", "macos"],
  engine: "motion",
  difficulty: "medium",
  status: "stable",
  performance: "light",
  mobile: "reduced",
  reducedMotion: true,
  dependencies: ["motion"],
  featured: true,
  props: [
    { name: "items", type: "{ id, label, icon, onClick }[]" },
    { name: "size", type: "number", default: "44", description: "Base icon size, px." },
    { name: "magnification", type: "number", default: "72", description: "Size right under the pointer, px." },
    { name: "distance", type: "number", default: "110", description: "Falloff radius, px." },
  ],
  notes: [
    "Falls back to a flat, evenly-sized row on touch and under reduced motion — magnification needs a hovering pointer.",
    "Width is measured against the dock container, not the viewport, so it works inside any layout.",
  ],
};
