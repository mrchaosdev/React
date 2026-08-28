import type { ComponentMeta } from "@/types/component";

export const trailCursorMeta: ComponentMeta = {
  id: "trail-cursor",
  name: "Trail Cursor",
  description:
    "Shader-based glow/smoke cursor trail with custom colors, taper, pulse, hotspot and idle fade.",
  category: "cursor",
  tags: ["cursor", "trail", "glow", "smoke", "shader", "ogl"],
  engine: "mixed",
  difficulty: "hard",
  status: "stable",
  performance: "medium",
  mobile: "disabled",
  reducedMotion: true,
  dependencies: ["ogl"],
  featured: true,
  props: [
    { name: "color", type: "string", default: "#67E8F9" },
    { name: "secondaryColor", type: "string", default: "#A78BFA" },
    { name: "trailLength", type: "number", default: "42", description: "Smoothed points, clamped 2-64." },
    { name: "trailWidth", type: "number", default: "9" },
    { name: "trailTaper", type: "number", default: "0.82" },
    { name: "followSpeed", type: "number", default: "0.16" },
    { name: "glowIntensity", type: "number", default: "2" },
    { name: "glowSpread", type: "number", default: "1.25" },
    { name: "hotspot", type: "number", default: "0.7" },
    { name: "brightness", type: "number", default: "1.35" },
    { name: "pulseSpeed", type: "number", default: "1.1" },
    { name: "noiseStrength", type: "number", default: "0.035" },
    { name: "blendMode", type: "'normal' | 'screen' | 'plus-lighter'", default: "screen" },
    { name: "contained", type: "boolean", default: "false" },
  ],
  a11y: [
    "Renders nothing on touch devices or under reduced motion",
    "Canvas is aria-hidden and does not block children",
  ],
  notes: ["Use contained for previews; mount once globally for full-app cursor trails."],
};
