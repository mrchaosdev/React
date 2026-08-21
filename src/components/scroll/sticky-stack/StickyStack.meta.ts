import type { ComponentMeta } from "@/types/component";

export const stickyStackMeta: ComponentMeta = {
  id: "sticky-stack",
  name: "Sticky Stack",
  description:
    "Cards that pin in sequence and scale down as the next one slides over them.",
  category: "scroll",
  tags: ["scroll", "sticky", "stack", "cards", "pin"],
  engine: "motion",
  difficulty: "medium",
  status: "stable",
  performance: "light",
  mobile: "full",
  reducedMotion: true,
  dependencies: ["motion"],
  featured: true,
  props: [
    { name: "top", type: "number", default: "96", description: "Pin offset from the top, in px." },
    { name: "offset", type: "number", default: "12", description: "Extra offset per card." },
    { name: "scaleStep", type: "number", default: "0.04" },
    { name: "container", type: "RefObject<HTMLElement>", description: "Omit to track the page — pass a ref for a nested scroll box. The sticky pin itself needs no such prop." },
  ],
  notes: [
    "Uses position: sticky for the pinning — no scroll listener, no pin spacer.",
    "Scaling is skipped entirely under reduced motion; the cards still stack.",
  ],
};
