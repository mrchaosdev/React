import type { ComponentMeta } from "@/types/component";

export const dotCursorMeta: ComponentMeta = {
  id: "dot-cursor",
  name: "Dot Cursor",
  description:
    "Premium luminous cursor with exact dot, spring ring, soft glow field and interactive hover expansion.",
  category: "cursor",
  tags: ["cursor", "dot", "ring", "glow", "hover", "motion"],
  engine: "mixed",
  difficulty: "medium",
  status: "stable",
  performance: "light",
  mobile: "disabled",
  reducedMotion: true,
  dependencies: ["motion"],
  featured: true,
  props: [
    { name: "color", type: "string", default: "#67E8F9" },
    { name: "secondaryColor", type: "string", default: "#A78BFA" },
    { name: "size", type: "number", default: "7", description: "Dot diameter, px." },
    { name: "ringSize", type: "number", default: "34" },
    { name: "glowSize", type: "number", default: "72" },
    { name: "ease", type: "number", default: "0.22", description: "Lower = lazier ring/glow." },
    { name: "interactiveSelector", type: "string", default: "a, button, [role='button'], input, textarea, select" },
    { name: "contained", type: "boolean", default: "false" },
  ],
  a11y: [
    "Renders nothing on touch devices or under reduced motion",
    "pointer-events-none, so it never blocks a click",
  ],
  notes: ["Includes CSS file for glow/ring styling and source viewer CSS tab."],
};
