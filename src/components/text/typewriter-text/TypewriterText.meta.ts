import type { ComponentMeta } from "@/types/component";

export const typewriterTextMeta: ComponentMeta = {
  id: "typewriter-text",
  name: "Typewriter Text",
  description:
    "Types, holds, deletes and moves to the next phrase. A single string types once and stops.",
  category: "text",
  tags: ["text", "typing", "terminal", "loop"],
  engine: "css",
  difficulty: "easy",
  status: "stable",
  performance: "light",
  mobile: "full",
  reducedMotion: true,
  dependencies: [],
  props: [
    { name: "words", type: "string | string[]" },
    { name: "typeSpeed", type: "number", default: "60", description: "ms per character." },
    { name: "deleteSpeed", type: "number", default: "30" },
    { name: "holdTime", type: "number", default: "1600" },
    { name: "showCursor", type: "boolean", default: "true" },
  ],
  a11y: [
    "aria-live=polite so the current phrase is announced",
    "Renders the first phrase statically under reduced motion",
  ],
  notes: ["Every timeout is cleared in the effect teardown — nothing leaks on unmount."],
};
