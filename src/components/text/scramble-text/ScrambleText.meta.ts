import type { ComponentMeta } from "@/types/component";

export const scrambleTextMeta: ComponentMeta = {
  id: "scramble-text",
  name: "Scramble Text",
  description:
    "Hacker decode: characters churn through noise then lock into place, left to right.",
  category: "text",
  tags: ["text", "scramble", "decode", "hacker", "terminal"],
  engine: "mixed",
  difficulty: "medium",
  status: "stable",
  performance: "light",
  mobile: "full",
  reducedMotion: true,
  dependencies: [],
  featured: true,
  props: [
    { name: "text", type: "string" },
    { name: "speed", type: "number", default: "2", description: "Higher = slower lock-in." },
    { name: "chars", type: "string", description: "Character pool used for the noise." },
    { name: "trigger", type: '"view" | "hover" | "mount"', default: '"view"' },
  ],
  a11y: [
    "Real text carries aria-label; the churning span is aria-hidden",
    "Renders the final string immediately under reduced motion",
  ],
  notes: [
    "Writes to the DOM node directly — no React re-render per frame.",
    "The RAF loop halts on the frame the last character resolves.",
  ],
};
