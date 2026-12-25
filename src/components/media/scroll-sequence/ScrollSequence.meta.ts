import type { ComponentMeta } from "@/types/component";

export const scrollSequenceMeta: ComponentMeta = {
  id: "scroll-sequence",
  name: "Scroll Sequence",
  description: "A pinned canvas scrubbed by scroll: play image frames or your own drawing function.",
  category: "media",
  tags: ["scroll", "canvas", "sequence", "scrub", "product", "story"],
  engine: "canvas",
  difficulty: "hard",
  status: "stable",
  performance: "medium",
  mobile: "full",
  reducedMotion: true,
  dependencies: ["motion"],
  usage: `<ScrollSequence captions={[{ at: 0, title: "Closed" }, { at: 0.6, title: "Open" }]} />`,
  props: [
    { name: "frames", type: "string[]", description: "Image URLs played as frames. Keep the array referentially stable." },
    { name: "fit", type: '"cover" | "contain"', default: '"cover"', description: "Contain shows the whole frame and carries its plain backdrop on above and below." },
    { name: "draw", type: "(ctx, frame) => void", description: "Procedural renderer when no frames are given. Keep it referentially stable." },
    { name: "captions", type: "{ at: number; title: string; body?: string }[]" },
    { name: "distance", type: "number", default: "2", description: "Extra scroll length, in stage heights." },
    { name: "height", type: "number", description: "Stage height in px; defaults to 100svh." },
    { name: "container", type: "RefObject<HTMLElement>", description: "Omit to track the page." },
    { name: "progress", type: "number", description: "Controlled 0–1 value, ignores scroll." },
    { name: "poster", type: "number", default: "0.6", description: "Frame shown under reduced motion." },
  ],
  notes: ["Repaints only when progress, size or theme changes, and not at all off-screen. DPR is capped at 2.", "Frames load once the stage is within one screen of view. blender/lens.py renders the set used in the Camera Repair template."],
};
