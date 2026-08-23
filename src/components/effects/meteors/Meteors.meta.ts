import type { ComponentMeta } from "@/types/component";

export const meteorsMeta: ComponentMeta = {
  id: "meteors",
  name: "Meteors",
  description:
    "Randomised falling streaks with a white-hot glowing head and a tail that trails correctly behind it. Drop into any positioned box.",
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
    "The tail is attached on the trailing side of the head, opposite the translateX direction — attaching it on the leading side (an earlier version of this component did) puts the fade in front of the head instead of behind it, which reads as backwards even if it's hard to say why at a glance.",
    "The angle comes only from the rotate-[...] class (the standalone CSS rotate property), never repeated inside the chaos-meteor keyframe — a static rotate property and an animated transform: rotate() compose additively, so repeating it there once doubled the angle and sent meteors climbing instead of falling.",
  ],
};
