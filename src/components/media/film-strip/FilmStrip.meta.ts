import type { ComponentMeta } from "@/types/component";

export const filmStripMeta: ComponentMeta = {
  id: "film-strip",
  name: "Film Strip",
  description: "A sprocketed reel that runs past a playhead as you scroll, with a live timecode.",
  category: "media",
  tags: ["scroll", "filmstrip", "reel", "video", "showcase"],
  engine: "motion",
  difficulty: "medium",
  status: "stable",
  performance: "light",
  mobile: "full",
  reducedMotion: true,
  dependencies: ["motion"],
  usage: `<FilmStrip frames={[{ label: "Opening", content: <img src="/shot-1.jpg" alt="" /> }]} />`,
  props: [
    { name: "frames", type: "{ label: string; content: ReactNode }[]" },
    { name: "frameWidth", type: "number", default: "260" },
    { name: "seconds", type: "number", default: "4", description: "Timecode length of each frame." },
    { name: "container", type: "RefObject<HTMLElement>", description: "Omit to track the page." },
    { name: "progress", type: "number", description: "Controlled 0–1 value, ignores scroll." },
  ],
  notes: ["Reduced motion gives a focusable, horizontally scrollable strip."],
};
