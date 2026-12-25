import type { ComponentMeta } from "@/types/component";

export const iconEffectMeta: ComponentMeta = {
  id: "icon-effect",
  name: "Icon Effect",
  description:
    "Eight hover animations for any icon — bounce, spin, pulse, wiggle, flip, glow, nudge and orbit — driven by CSS and triggered by the icon or its parent button.",
  category: "effects",
  tags: ["icon", "hover", "micro-interaction", "button", "css", "svg"],
  engine: "css",
  difficulty: "easy",
  status: "stable",
  performance: "light",
  mobile: "full",
  reducedMotion: true,
  dependencies: [],
  featured: true,
  usage: `  return (
    <button type="button" className="inline-flex items-center gap-2">
      <IconEffect effect="nudge">
        <ArrowRight className="size-4" aria-hidden />
      </IconEffect>
      Continue
    </button>
  );`,
  props: [
    { name: "children", type: "ReactNode", description: "The icon. Any icon set, or an inline <svg>." },
    {
      name: "effect",
      type: '"bounce" | "spin" | "pulse" | "wiggle" | "flip" | "glow" | "nudge" | "orbit"',
      default: '"bounce"',
    },
    {
      name: "trigger",
      type: '"hover" | "always"',
      default: '"hover"',
      description: "Hover also fires when the parent button is hovered or focused.",
    },
    { name: "speed", type: "number", default: "0.6", description: "Seconds for one play." },
    { name: "intensity", type: "number", default: "1", description: "Scales how far the effect travels." },
    { name: "color", type: "string", description: "Glow and orbit accent; defaults to the icon's own colour." },
    { name: "disabled", type: "boolean", default: "false" },
  ],
  a11y: [
    "Presentational wrapper: it adds no role and no label. Keep aria-hidden on the icon and label the control it sits in.",
    "Hover effects also fire on :focus-visible, so a keyboard user sees the same feedback as a mouse user.",
    "Under reduced motion the icon holds still; glow keeps its colour change, which is the part that carries meaning.",
  ],
  notes: [
    "Transform and filter only — no layout is read or written, so a row of these costs nothing on scroll.",
    "The wrapper is animated, never the icon's paths, which is why the same effects work on any icon set.",
    "Orbit is the one effect that adds an element: a dot on a rotating track around the icon.",
  ],
};
