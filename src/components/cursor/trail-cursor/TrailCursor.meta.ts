import type { ComponentMeta } from "@/types/component";

export const trailCursorMeta: ComponentMeta = {
  id: "trail-cursor",
  name: "Trail Cursor",
  description:
    "Canvas ribbon that chases the pointer, tapering as it goes. Window-wide or confined to a box.",
  category: "cursor",
  tags: ["cursor", "trail", "canvas", "pointer"],
  engine: "canvas",
  difficulty: "medium",
  status: "stable",
  performance: "medium",
  mobile: "disabled",
  reducedMotion: true,
  dependencies: [],
  featured: true,
  props: [
    { name: "length", type: "number", default: "22", description: "Segments in the tail." },
    { name: "color", type: "string", default: "--primary token" },
    { name: "width", type: "number", default: "6" },
    { name: "ease", type: "number", default: "0.35", description: "Lower = lazier tail." },
    { name: "contained", type: "boolean", default: "false", description: "Confine to the parent box." },
  ],
  a11y: [
    "Renders nothing on touch devices or under reduced motion",
    "pointer-events-none, so it never blocks a click",
  ],
  notes: ["DPR capped at 2; the RAF loop pauses while the tab is hidden."],
};
