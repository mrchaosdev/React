import type { ComponentMeta } from "@/types/component";

export const chaosSphereMeta: ComponentMeta = {
  id: "chaos-sphere",
  name: "Chaos Sphere",
  description:
    "A pulsing AI orb built from a Fibonacci dot lattice, with travelling ripples, LED colour cycles and drag-to-rotate interaction.",
  category: "3d",
  tags: ["ai", "sphere", "orb", "pulse", "canvas", "fibonacci", "interactive"],
  engine: "canvas",
  difficulty: "hard",
  status: "stable",
  performance: "medium",
  mobile: "reduced",
  reducedMotion: true,
  dependencies: [],
  featured: true,
  inspiredBy: ["ChaosPay", "Chaos Market AI"],
  usage: `  return (
    <ChaosSphere
      bpm={88}
      amplitude={0.075}
      tone="neutral"
      busy
      interactive
    />
  );`,
  props: [
    { name: "bpm", type: "number", default: "64", description: "Double-beat pulse rate." },
    { name: "amplitude", type: "number", default: "0.06", description: "Pulse depth as a fraction of radius." },
    { name: "tone", type: '"positive" | "negative" | "neutral"', default: '"neutral"' },
    { name: "impulse", type: "number", default: "0", description: "Change the value to fire one travelling ripple." },
    { name: "busy", type: "boolean", default: "false", description: "Raises resting brightness." },
    { name: "points", type: "number", default: "950", description: "Dot count; capped at 650 on small screens." },
    { name: "height", type: "number", default: "320", description: "Canvas height in CSS pixels." },
    { name: "interactive", type: "boolean", default: "true", description: "Enables pointer tilt and drag-to-rotate." },
    { name: "led", type: "boolean", default: "true", description: "Cycles surface colours with the pulse." },
    { name: "ariaLabel", type: "string", description: "Optional accessible image label; otherwise decorative." },
  ],
  a11y: [
    "Decorative by default; set ariaLabel only when the sphere communicates meaningful state.",
    "Reduced-motion mode paints a still frame and disables ambient rotation and ripples.",
  ],
  notes: [
    "Ported from Arc's ChaosSphere and adapted to Chaos UI's theme tokens and presets.",
    "Uses Canvas 2D projection rather than WebGL; no Three.js dependency is needed.",
    "Caps device pixel ratio at 2, reduces the mobile point count, and pauses off-screen or in a hidden tab.",
  ],
};
