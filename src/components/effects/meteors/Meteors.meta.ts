import type { ComponentMeta } from "@/types/component";

export const meteorsMeta: ComponentMeta = {
  id: "meteors",
  name: "Meteors",
  description:
    "Randomised falling streaks with glowing tails. Drop into any positioned box.",
  category: "effects",
  tags: ["meteor", "decorative", "space", "hero", "css"],
  engine: "css",
  difficulty: "easy",
  status: "stable",
  performance: "light",
  mobile: "reduced",
  reducedMotion: true,
  dependencies: [],
  props: [
    { name: "count", type: "number", default: "16" },
    { name: "duration", type: "number", default: "5", description: "Base seconds per crossing." },
    { name: "color", type: "string", default: "var(--primary)" },
    { name: "angle", type: "number", default: "215" },
  ],
  notes: [
    "Layout is randomised once per mount via useMemo, so re-renders stay stable.",
    "Drop count to about 8 on mobile.",
  ],
};
