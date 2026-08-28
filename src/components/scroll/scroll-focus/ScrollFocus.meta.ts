import type { ComponentMeta } from "@/types/component";

export const scrollFocusMeta: ComponentMeta = {
  id: "scroll-focus",
  name: "Scroll Focus",
  description: "Children sharpen, brighten and grow as they pass the viewport centre, then dissolve back into depth.",
  category: "scroll",
  tags: ["scroll", "focus", "blur", "depth", "cards"],
  engine: "motion",
  difficulty: "medium",
  status: "stable",
  performance: "light",
  mobile: "reduced",
  reducedMotion: true,
  dependencies: ["motion"],
  featured: true,
  props: [
    { name: "children", type: "ReactNode", description: "The content to bring into focus." },
    { name: "children", type: "ReactNode | ReactNode[]" },
    { name: "container", type: "RefObject<HTMLElement | null>" },
    { name: "blur", type: "number", default: "8" },
    { name: "scale", type: "number", default: "0.86" },
    { name: "distance", type: "number", default: "34" },
    { name: "dimOpacity", type: "number", default: "0.22" },
  ],
};
