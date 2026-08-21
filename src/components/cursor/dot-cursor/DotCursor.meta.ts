import type { ComponentMeta } from "@/types/component";

export const dotCursorMeta: ComponentMeta = {
  id: "dot-cursor",
  name: "Dot Cursor",
  description:
    "Two-part custom cursor: an exact-tracking dot plus a spring-trailing ring that grows over interactive elements.",
  category: "cursor",
  tags: ["cursor", "dot", "ring", "pointer", "hover"],
  engine: "motion",
  difficulty: "medium",
  status: "stable",
  performance: "light",
  mobile: "disabled",
  reducedMotion: true,
  dependencies: ["motion"],
  featured: true,
  props: [
    { name: "color", type: "string", default: "var(--primary)" },
    { name: "size", type: "number", default: "8", description: "Dot diameter, px." },
    { name: "ringSize", type: "number", default: "32" },
    { name: "ease", type: "number", default: "0.2", description: "Lower = lazier ring." },
    { name: "interactiveSelector", type: "string", default: "\"a, button, [role='button'], input, textarea, select\"" },
    { name: "contained", type: "boolean", default: "false", description: "Confine to the parent box instead of the window." },
  ],
  a11y: [
    "Renders nothing on touch devices or under reduced motion",
    "pointer-events-none, so it never blocks a click",
  ],
  notes: ["Mounted globally in a real app; use `contained` only for previews like the one above."],
};
