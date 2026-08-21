import type { ComponentMeta } from "@/types/component";

export const particlesMeta: ComponentMeta = {
  id: "particles",
  name: "Particles",
  description:
    "Canvas particle field with optional proximity lines and pointer repulsion. Pauses when off-screen.",
  category: "background",
  tags: ["particles", "canvas", "network", "cursor", "hero"],
  engine: "canvas",
  difficulty: "medium",
  status: "stable",
  performance: "medium",
  mobile: "reduced",
  reducedMotion: true,
  dependencies: [],
  featured: true,
  props: [
    { name: "count", type: "number", default: "90", description: "Desktop count; scaled down automatically on small screens." },
    { name: "color", type: "string", default: "--primary token" },
    { name: "speed", type: "number", default: "0.25" },
    { name: "connect", type: "boolean", default: "false" },
    { name: "connectDistance", type: "number", default: "120" },
    { name: "repel", type: "boolean", default: "false" },
    { name: "repelRadius", type: "number", default: "130" },
  ],
  notes: [
    "DPR capped at 2; count scaled by viewport width.",
    "RAF pauses off-screen and when the tab is hidden.",
    "Connect mode is O(n squared) — keep count under about 120 when it is on.",
    "Under reduced motion particles are drawn once and never move.",
  ],
};
