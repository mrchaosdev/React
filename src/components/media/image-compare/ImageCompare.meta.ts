import type { ComponentMeta } from "@/types/component";

export const imageCompareMeta: ComponentMeta = {
  id: "image-compare",
  name: "Image Compare",
  description:
    "Drag-to-reveal before/after slider. before and after accept any ReactNode — an <img>, a video, or a plain colour.",
  category: "media",
  tags: ["image", "compare", "slider", "before-after", "drag"],
  engine: "mixed",
  difficulty: "medium",
  status: "stable",
  performance: "light",
  mobile: "full",
  reducedMotion: true,
  dependencies: ["lucide-react"],
  featured: true,
  props: [
    { name: "before", type: "ReactNode" },
    { name: "after", type: "ReactNode" },
    { name: "beforeLabel", type: "string", default: '"Before"' },
    { name: "afterLabel", type: "string", default: '"After"' },
    { name: "defaultPosition", type: "number", default: "50" },
    { name: "color", type: "string", default: "var(--primary)" },
  ],
  a11y: ["Handle is role=slider with aria-valuenow/min/max and left/right arrow key support."],
  notes: ["Uses pointer capture on the handle, so dragging keeps tracking even outside the box's bounds."],
};
