import type { ComponentMeta } from "@/types/component";

export const scrollHighlightMeta: ComponentMeta = {
  id: "scroll-highlight",
  name: "Scroll Highlight",
  description: "A paragraph resolves word by word with colour, lift and blur mapped directly to scroll progress.",
  category: "scroll",
  tags: ["scroll", "text", "highlight", "reveal", "editorial"],
  engine: "motion",
  difficulty: "medium",
  status: "stable",
  performance: "light",
  mobile: "full",
  reducedMotion: true,
  dependencies: ["motion"],
  featured: true,
  props: [
    { name: "text", type: "string" },
    { name: "container", type: "RefObject<HTMLElement | null>" },
    { name: "activeColor", type: "string", default: '"#f8fafc"' },
    { name: "mutedColor", type: "string", default: '"#334155"' },
    { name: "blur", type: "number", default: "4" },
    { name: "stagger", type: "number", default: "0.72" },
  ],
};
