import type { ComponentMeta } from "@/types/component";

export const pinnedChaptersMeta: ComponentMeta = {
  id: "pinned-chapters",
  name: "Pinned Chapters",
  description: "Pinned horizontal chapters scrubbed by page scroll, with a clickable progress rail.",
  category: "scroll",
  tags: ["scroll", "horizontal", "pin", "chapters", "progress", "story"],
  engine: "motion",
  difficulty: "medium",
  status: "stable",
  performance: "light",
  mobile: "full",
  reducedMotion: true,
  dependencies: ["motion"],
  usage: `<PinnedChapters chapters={[{ title: "One", content: <One /> }, { title: "Two", content: <Two /> }]} />`,
  props: [
    { name: "chapters", type: "{ title: string; content: ReactNode }[]" },
    { name: "distance", type: "number", default: "1", description: "Stage heights of scroll per chapter change." },
    { name: "height", type: "number", description: "Stage height in px; defaults to 100svh." },
    { name: "container", type: "RefObject<HTMLElement>", description: "Omit to track the page." },
    { name: "progress", type: "number", description: "Controlled 0–1 value, ignores scroll." },
  ],
  a11y: ["Off-screen chapters are inert; rail buttons are keyboard reachable."],
  notes: ["Reduced motion renders the chapters as a plain vertical stack."],
};
