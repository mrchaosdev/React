import type { ComponentMeta } from "@/types/component";

export const lineRevealTextMeta: ComponentMeta = {
  id: "line-reveal-text",
  name: "Line Reveal Text",
  description:
    "Each line slides up out of its own mask as the block scrolls into view — the agency-site heading reveal, powered by GSAP's real SplitText.",
  category: "text",
  tags: ["text", "gsap", "split-text", "reveal", "mask", "heading", "scroll"],
  engine: "gsap",
  difficulty: "medium",
  status: "stable",
  performance: "light",
  mobile: "full",
  reducedMotion: true,
  dependencies: ["gsap"],
  featured: true,
  props: [
    { name: "text", type: "string" },
    { name: "as", type: '"h1" | "h2" | "h3" | "p" | "div"', default: "div" },
    { name: "duration", type: "number", default: "0.9" },
    { name: "stagger", type: "number", default: "0.12" },
    { name: "delay", type: "number", default: "0" },
    { name: "once", type: "boolean", default: "true" },
    { name: "lineClassName", type: "string" },
  ],
  notes: [
    "GSAP's SplitText measures real wrapped lines and re-splits on resize/font-load via autoSplit — the other Split Text component in this library only breaks on literal \\n, which drifts the moment the container width changes.",
    "mask: \"lines\" is what wraps every line in its own overflow-hidden clip — the slide-up-from-behind-a-mask look is otherwise a decent amount of manual DOM wrapping.",
    "First GSAP dependency in the library — the dependency ladder (blueprint §5) puts it a notch above Motion for exactly this kind of text-measurement-heavy split, which Motion has no equivalent for.",
  ],
};
