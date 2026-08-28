import type { ComponentMeta } from "@/types/component";

export const parallaxMeta: ComponentMeta = {
  id: "parallax",
  name: "Parallax",
  description:
    "Transform-only scroll parallax with an optional zoom. Negative speed moves against the page.",
  category: "scroll",
  tags: ["scroll", "parallax", "depth", "motion"],
  engine: "motion",
  difficulty: "easy",
  status: "stable",
  performance: "light",
  mobile: "full",
  reducedMotion: true,
  dependencies: ["motion"],
  props: [
    { name: "children", type: "ReactNode", description: "The content to parallax." },
    { name: "speed", type: "number", default: "0.25" },
    { name: "axis", type: '"y" | "x"', default: '"y"' },
    { name: "zoom", type: "number", default: "0" },
    { name: "container", type: "RefObject<HTMLElement>", description: "Omit to track the page — pass a ref for a nested scroll box." },
  ],
  notes: ["Never animates top/left — only transform, so it stays on the compositor."],
};
