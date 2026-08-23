import type { ComponentMeta } from "@/types/component";

export const glitchTextMeta: ComponentMeta = {
  id: "glitch-text",
  name: "Glitch Text",
  description:
    "Hover-to-decrypt heading built on GSAP's ScrambleTextPlugin — still-scrambling characters glow, settled ones don't, which is what reads as glitch rather than plain cycling.",
  category: "text",
  tags: ["text", "gsap", "scramble", "glitch", "decrypt", "hacker", "hover"],
  engine: "gsap",
  difficulty: "easy",
  status: "stable",
  performance: "light",
  mobile: "full",
  reducedMotion: true,
  dependencies: ["gsap"],
  featured: true,
  props: [
    { name: "text", type: "string" },
    { name: "trigger", type: '"hover" | "view" | "mount"', default: "hover" },
    { name: "duration", type: "number", default: "1" },
    { name: "speed", type: "number", default: "0.4", description: "Higher scrambles faster per character." },
    { name: "chars", type: "string" },
  ],
  notes: [
    "The other Scramble Text component in this library is a hand-rolled requestAnimationFrame loop — this one leans on GSAP's ScrambleTextPlugin instead, which is what unlocks newClass/oldClass: separate styling for characters still scrambling versus ones that have settled, without any extra bookkeeping in this component.",
    "chaos-glitch-scrambling / chaos-glitch-settled live in src/styles/utilities.css as @utility rules — the plugin sets them as literal class names on generated character spans, so they can't be composed inline as arbitrary Tailwind values.",
  ],
};
