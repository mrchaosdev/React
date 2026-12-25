import type { ComponentMeta } from "@/types/component";

export const splitTextMeta: ComponentMeta = {
  id: "split-text",
  name: "Split Text",
  description:
    "Character, word or line reveal with a 3D tilt and configurable stagger. Fires when it scrolls into view.",
  category: "text",
  tags: ["text", "reveal", "stagger", "scroll"],
  engine: "motion",
  difficulty: "easy",
  status: "stable",
  performance: "light",
  mobile: "full",
  reducedMotion: true,
  dependencies: ["motion"],
  featured: true,
  props: [
    { name: "text", type: "string", description: "Newlines split into lines." },
    { name: "by", type: '"char" | "word" | "line"', default: '"char"' },
    { name: "stagger", type: "number", default: "0.03" },
    { name: "duration", type: "number", default: "0.6" },
    { name: "y", type: "number", default: "24" },
    { name: "once", type: "boolean", default: "true" },
    { name: "as", type: '"h1" | "h2" | "h3" | "p" | "span" | "div"', default: '"span"' },
  ],
  a11y: [
    "Full string exposed once as screen-reader-only text",
    "Split pieces are aria-hidden so screen readers do not spell the word",
    "Renders plain text when prefers-reduced-motion is set",
  ],
};
