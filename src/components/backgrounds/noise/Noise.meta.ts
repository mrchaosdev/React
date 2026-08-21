import type { ComponentMeta } from "@/types/component";

export const noiseMeta: ComponentMeta = {
  id: "noise",
  name: "Noise",
  description:
    "Inline SVG turbulence grain overlay. Kills gradient banding and adds texture to flat surfaces.",
  category: "background",
  tags: ["noise", "grain", "texture", "svg", "overlay"],
  engine: "svg",
  difficulty: "easy",
  status: "stable",
  performance: "light",
  mobile: "full",
  reducedMotion: true,
  dependencies: [],
  props: [
    { name: "opacity", type: "number", default: "0.06" },
    { name: "frequency", type: "number", default: "0.8", description: "Higher = finer grain." },
    { name: "animate", type: "boolean", default: "false", description: "Film-style jitter." },
    { name: "blend", type: '"overlay" | "soft-light" | "normal" | "screen"', default: '"overlay"' },
  ],
  notes: ["Data URI, so there is no extra network request."],
};
