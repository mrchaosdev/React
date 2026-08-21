import type { ComponentMeta } from "@/types/component";

export const dnaHelixMeta: ComponentMeta = {
  id: "dna-helix",
  name: "DNA Helix",
  description:
    "Double helix that twists as the page scrolls past it — a fake-3D canvas effect where rotation is driven by scroll progress, not a clock.",
  category: "scroll",
  tags: ["scroll", "dna", "helix", "canvas", "3d", "decorative"],
  engine: "canvas",
  difficulty: "medium",
  status: "stable",
  performance: "medium",
  mobile: "full",
  reducedMotion: true,
  dependencies: ["motion"],
  featured: true,
  props: [
    { name: "turns", type: "number", default: "3", description: "Full rotations across the element's scroll range." },
    { name: "points", type: "number", default: "46", description: "Dots per strand." },
    { name: "radius", type: "number", default: "56", description: "Horizontal sway of the twist, px." },
    { name: "colorA", type: "string", default: "--primary token" },
    { name: "colorB", type: "string", default: "--secondary token" },
    { name: "rungColor", type: "string", default: '"#71717a"' },
    { name: "rungs", type: "boolean", default: "true" },
    { name: "glow", type: "boolean", default: "true" },
    { name: "container", type: "RefObject<HTMLElement>", description: "Omit to track the page — pass a ref for a nested scroll box." },
  ],
  notes: [
    "Redraws only while in view (IntersectionObserver-gated) — scrolling it off-screen stops the canvas work entirely.",
    "Depth is a plain sin/cos projection, not a 3D library: z = cos(angle) sizes, dims and z-orders each dot.",
    "Under reduced motion it draws one static frame at a fixed angle instead of subscribing to scroll.",
  ],
};
