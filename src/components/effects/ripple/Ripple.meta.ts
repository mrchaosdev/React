import type { ComponentMeta } from "@/types/component";

export const rippleMeta: ComponentMeta = {
  id: "ripple",
  name: "Ripple",
  description:
    "Click ripple that expands from the pointer and cleans itself up on animation end.",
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
    { name: "disabled", type: "boolean", default: "false" },
  ],
  notes: [
    "Drops unmount on animationend — no timers, no leaked nodes.",
    "Skipped entirely under reduced motion.",
  ],
};
