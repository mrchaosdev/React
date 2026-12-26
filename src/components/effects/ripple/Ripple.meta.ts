import type { ComponentMeta } from "@/types/component";

export const rippleMeta: ComponentMeta = {
  id: "ripple",
  name: "Ripple",
  description:
    "A ripple that spreads from where you press: one soft disc, or rings like a stone in water.",
  category: "effects",
  tags: ["ripple", "click", "feedback", "button"],
  engine: "css",
  difficulty: "easy",
  status: "stable",
  performance: "light",
  mobile: "full",
  reducedMotion: true,
  dependencies: [],
  props: [
    { name: "children", type: "ReactNode", description: "The element to wrap." },
    { name: "color", type: "string", description: "Any CSS colour; defaults to a translucent foreground." },
    { name: "duration", type: "number", default: "600", description: "ms." },
    { name: "variant", type: '"fill" | "rings"', default: '"fill"', description: "One soft disc, or three thin circles like a stone in water." },
    { name: "auto", type: "number", default: "0", description: "Drop one by itself every so many ms." },
    { name: "disabled", type: "boolean", default: "false" },
  ],
  notes: [
    "Drops unmount on animationend, so no dead nodes are left behind.",
    "Skipped entirely under reduced motion.",
  ],
};
