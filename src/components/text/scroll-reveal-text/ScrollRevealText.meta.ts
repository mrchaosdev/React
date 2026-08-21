import type { ComponentMeta } from "@/types/component";

export const scrollRevealTextMeta: ComponentMeta = {
  id: "scroll-reveal-text",
  name: "Scroll Reveal Text",
  description:
    "Paragraph that lights up word by word, driven by the block position in the viewport.",
  category: "text",
  tags: ["text", "scroll", "reveal", "paragraph"],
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
    { name: "baseOpacity", type: "number", default: "0.15" },
    { name: "blur", type: "number", default: "4" },
    { name: "offset", type: "[string, string]", default: '["start 0.85", "end 0.4"]' },
    { name: "container", type: "RefObject<HTMLElement>", description: "Omit to track the page — pass a ref for a nested scroll box." },
  ],
  notes: [
    "Words subscribe to a MotionValue, so scrolling never triggers a React render.",
  ],
};
