import type { ComponentType } from "react";
import type { ComponentCategory } from "@/types/component";

export type Control =
  | { kind: "number"; name: string; label?: string; min: number; max: number; step: number; value: number }
  | { kind: "boolean"; name: string; label?: string; value: boolean }
  | { kind: "color"; name: string; label?: string; value: string }
  | { kind: "select"; name: string; label?: string; options: string[]; value: string }
  | { kind: "text"; name: string; label?: string; value: string };

export type PlaygroundConfig = {
  id: string;
  name: string;
  category: ComponentCategory;
  /** Which registry component this drives. */
  tag: string;
  /** How the preview stage is framed. */
  stage: "fill" | "center";
  /** Optional child rendered inside the component. */
  child?: "card" | "button" | "tags" | "icon";
  load: () => Promise<Record<string, ComponentType<Record<string, unknown>>>>;
  controls: Control[];
};

/**
 * Playground is opt-in per component: a control schema plus a loader.
 * Anything not listed here still has its demo on the component page.
 */
export const playgrounds: PlaygroundConfig[] = [
  {
    id: "aurora",
    category: "background",
    name: "Aurora",
    tag: "Aurora",
    stage: "fill",
    load: () => import("@/components/backgrounds/aurora/Aurora") as never,
    controls: [
      { kind: "number", name: "speed", min: 4, max: 40, step: 1, value: 18 },
      { kind: "number", name: "intensity", min: 0.1, max: 1, step: 0.05, value: 0.55 },
      { kind: "number", name: "blur", min: 20, max: 160, step: 5, value: 80 },
      { kind: "boolean", name: "grain", value: true },
    ],
  },
  {
    id: "particles",
    category: "background",
    name: "Particles",
    tag: "Particles",
    stage: "fill",
    load: () => import("@/components/backgrounds/particles/Particles") as never,
    controls: [
      { kind: "number", name: "count", min: 10, max: 200, step: 5, value: 90 },
      { kind: "number", name: "speed", min: 0.05, max: 1.5, step: 0.05, value: 0.25 },
      { kind: "number", name: "opacity", min: 0.1, max: 1, step: 0.05, value: 0.6 },
      { kind: "boolean", name: "connect", value: true },
      { kind: "number", name: "connectDistance", min: 40, max: 220, step: 10, value: 120 },
      { kind: "boolean", name: "repel", value: true },
      { kind: "color", name: "color", value: "#fbdd74" },
    ],
  },
  {
    id: "grid-background",
    category: "background",
    name: "Grid Background",
    tag: "GridBackground",
    stage: "fill",
    load: () => import("@/components/backgrounds/grid-background/GridBackground") as never,
    controls: [
      { kind: "number", name: "size", min: 8, max: 120, step: 2, value: 40 },
      { kind: "number", name: "lineWidth", min: 1, max: 4, step: 1, value: 1 },
      { kind: "boolean", name: "fade", value: true },
      { kind: "boolean", name: "animate", value: false },
      { kind: "number", name: "speed", min: 2, max: 40, step: 1, value: 12 },
      { kind: "color", name: "color", value: "#fbdd74" },
    ],
  },
  {
    id: "dot-grid",
    category: "background",
    name: "Dot Grid",
    tag: "DotGrid",
    stage: "fill",
    load: () => import("@/components/backgrounds/dot-grid/DotGrid") as never,
    controls: [
      { kind: "number", name: "size", min: 8, max: 60, step: 2, value: 22 },
      { kind: "number", name: "dotSize", min: 0.5, max: 4, step: 0.1, value: 1.2 },
      { kind: "boolean", name: "fade", value: true },
      { kind: "boolean", name: "spotlight", value: false },
      { kind: "color", name: "color", value: "#fbdd74" },
    ],
  },
  {
    id: "meteors",
    category: "effects",
    name: "Meteors",
    tag: "Meteors",
    stage: "fill",
    load: () => import("@/components/effects/meteors/Meteors") as never,
    controls: [
      { kind: "number", name: "count", min: 4, max: 60, step: 2, value: 16 },
      { kind: "number", name: "duration", min: 2, max: 14, step: 0.5, value: 5 },
      { kind: "number", name: "angle", min: 180, max: 260, step: 5, value: 215 },
      { kind: "color", name: "color", value: "#fbdd74" },
    ],
  },
  {
    id: "spotlight-background",
    category: "background",
    name: "Spotlight Background",
    tag: "SpotlightBackground",
    stage: "fill",
    load: () =>
      import("@/components/backgrounds/spotlight-background/SpotlightBackground") as never,
    controls: [
      { kind: "number", name: "x", min: 0, max: 100, step: 1, value: 50 },
      { kind: "number", name: "y", min: -40, max: 40, step: 1, value: -10 },
      { kind: "number", name: "size", min: 30, max: 160, step: 5, value: 90 },
      { kind: "number", name: "intensity", min: 0.05, max: 1, step: 0.05, value: 0.28 },
      { kind: "boolean", name: "animate", value: true },
      { kind: "color", name: "color", value: "#fbdd74" },
    ],
  },
  {
    id: "gradient-text",
    category: "text",
    name: "Gradient Text",
    tag: "GradientText",
    stage: "center",
    load: () => import("@/components/text/gradient-text/GradientText") as never,
    controls: [
      { kind: "text", name: "children", label: "text", value: "Chaos in colour" },
      { kind: "number", name: "speed", min: 1, max: 20, step: 0.5, value: 6 },
      { kind: "number", name: "angle", min: 0, max: 360, step: 5, value: 110 },
      { kind: "boolean", name: "animate", value: true },
    ],
  },
  {
    id: "blur-text",
    category: "text",
    name: "Blur Text",
    tag: "BlurText",
    stage: "center",
    load: () => import("@/components/text/blur-text/BlurText") as never,
    controls: [
      { kind: "text", name: "text", value: "Focus arrives one word at a time" },
      { kind: "select", name: "by", options: ["word", "char"], value: "word" },
      { kind: "number", name: "blur", min: 2, max: 30, step: 1, value: 10 },
      { kind: "number", name: "stagger", min: 0.01, max: 0.3, step: 0.01, value: 0.05 },
      { kind: "select", name: "direction", options: ["up", "down"], value: "up" },
    ],
  },
  {
    id: "scramble-text",
    category: "text",
    name: "Scramble Text",
    tag: "ScrambleText",
    stage: "center",
    load: () => import("@/components/text/scramble-text/ScrambleText") as never,
    controls: [
      { kind: "text", name: "text", value: "DECODING CHAOS" },
      { kind: "number", name: "speed", min: 1, max: 8, step: 1, value: 2 },
      { kind: "select", name: "trigger", options: ["view", "hover", "mount"], value: "mount" },
    ],
  },
  {
    id: "tilt",
    category: "effects",
    name: "Tilt",
    tag: "Tilt",
    stage: "center",
    child: "card",
    load: () => import("@/components/effects/tilt/Tilt") as never,
    controls: [
      { kind: "number", name: "max", min: 2, max: 40, step: 1, value: 12 },
      { kind: "number", name: "scale", min: 1, max: 1.2, step: 0.01, value: 1.02 },
      { kind: "number", name: "perspective", min: 300, max: 2000, step: 50, value: 900 },
      { kind: "boolean", name: "glare", value: true },
      { kind: "boolean", name: "reverse", value: false },
    ],
  },
  {
    id: "glow-border",
    category: "effects",
    name: "Glow Border",
    tag: "GlowBorder",
    stage: "center",
    child: "card",
    load: () => import("@/components/effects/glow-border/GlowBorder") as never,
    controls: [
      { kind: "number", name: "width", min: 1, max: 6, step: 1, value: 1 },
      { kind: "number", name: "radius", min: 0, max: 40, step: 2, value: 14 },
      { kind: "number", name: "blur", min: 0, max: 60, step: 2, value: 18 },
      { kind: "number", name: "intensity", min: 0, max: 1, step: 0.05, value: 0.7 },
      { kind: "number", name: "speed", min: 0, max: 20, step: 1, value: 0 },
      { kind: "boolean", name: "hoverOnly", value: false },
      { kind: "color", name: "color", value: "#fbdd74" },
      { kind: "color", name: "secondaryColor", value: "#4fc4cf" },
    ],
  },
  {
    id: "icon-effect",
    category: "effects",
    name: "Icon Effect",
    tag: "IconEffect",
    stage: "center",
    child: "icon",
    load: () => import("@/components/effects/icon-effect/IconEffect") as never,
    controls: [
      {
        kind: "select",
        name: "effect",
        options: ["bounce", "spin", "pulse", "wiggle", "flip", "glow", "nudge", "orbit"],
        value: "bounce",
      },
      // `always` by default: on `hover` the stage sits still until you point
      // at the icon, which makes the other controls look broken.
      { kind: "select", name: "trigger", options: ["always", "hover"], value: "always" },
      { kind: "number", name: "speed", min: 0.2, max: 4, step: 0.1, value: 0.6 },
      { kind: "number", name: "intensity", min: 0.2, max: 2.5, step: 0.1, value: 1 },
      { kind: "color", name: "color", value: "#fbdd74" },
      { kind: "boolean", name: "disabled", value: false },
    ],
  },
  {
    id: "magnetic",
    category: "effects",
    name: "Magnetic",
    tag: "Magnetic",
    stage: "center",
    child: "button",
    load: () => import("@/components/effects/magnetic/Magnetic") as never,
    controls: [
      { kind: "number", name: "strength", min: 0.05, max: 1.2, step: 0.05, value: 0.35 },
      { kind: "number", name: "padding", min: 0, max: 80, step: 4, value: 24 },
      { kind: "number", name: "stiffness", min: 40, max: 500, step: 10, value: 220 },
      { kind: "number", name: "damping", min: 4, max: 40, step: 1, value: 18 },
    ],
  },
  {
    id: "marquee",
    category: "effects",
    name: "Marquee",
    tag: "Marquee",
    stage: "center",
    child: "tags",
    load: () => import("@/components/effects/marquee/Marquee") as never,
    controls: [
      { kind: "number", name: "speed", min: 4, max: 90, step: 2, value: 28 },
      { kind: "select", name: "direction", options: ["left", "right"], value: "left" },
      { kind: "number", name: "gap", min: 4, max: 80, step: 4, value: 24 },
      { kind: "boolean", name: "fade", value: true },
      { kind: "boolean", name: "pauseOnHover", value: true },
    ],
  },
  {
    id: "starfield",
    category: "background",
    name: "Starfield",
    tag: "Starfield",
    stage: "fill",
    load: () => import("@/components/backgrounds/starfield/Starfield") as never,
    controls: [
      { kind: "number", name: "count", min: 40, max: 600, step: 20, value: 320 },
      { kind: "number", name: "speed", min: 0.2, max: 6, step: 0.2, value: 1 },
      { kind: "number", name: "depth", min: 300, max: 2000, step: 50, value: 900 },
      { kind: "boolean", name: "warp", value: true },
      { kind: "color", name: "color", value: "#ffffff" },
    ],
  },
  {
    id: "animated-gradient",
    category: "background",
    name: "Animated Gradient",
    tag: "AnimatedGradient",
    stage: "fill",
    load: () =>
      import("@/components/backgrounds/animated-gradient/AnimatedGradient") as never,
    controls: [
      { kind: "select", name: "variant", options: ["mesh", "linear", "conic"], value: "mesh" },
      { kind: "number", name: "speed", min: 2, max: 40, step: 1, value: 12 },
      { kind: "number", name: "opacity", min: 0.1, max: 1, step: 0.05, value: 0.7 },
      { kind: "number", name: "blur", min: 0, max: 80, step: 2, value: 0 },
    ],
  },
  {
    id: "spinner",
    category: "loader",
    name: "Spinner",
    tag: "Spinner",
    stage: "center",
    load: () => import("@/components/loaders/spinner/Spinner") as never,
    controls: [
      { kind: "select", name: "variant", options: ["ring", "dots", "bars"], value: "ring" },
      { kind: "number", name: "size", min: 12, max: 64, step: 2, value: 24 },
      { kind: "number", name: "speed", min: 0.3, max: 2, step: 0.1, value: 0.8 },
      { kind: "color", name: "color", value: "#fbdd74" },
    ],
  },
  {
    id: "progress-bar",
    category: "loader",
    name: "Progress Bar",
    tag: "ProgressBar",
    stage: "center",
    load: () => import("@/components/loaders/progress-bar/ProgressBar") as never,
    controls: [
      { kind: "number", name: "value", min: 0, max: 100, step: 1, value: 60 },
      { kind: "boolean", name: "indeterminate", value: false },
      { kind: "number", name: "height", min: 2, max: 20, step: 1, value: 6 },
      { kind: "number", name: "speed", min: 0.4, max: 3, step: 0.1, value: 1.4 },
    ],
  },
  {
    id: "shimmer-button",
    category: "button",
    name: "Shimmer Button",
    tag: "ShimmerButton",
    stage: "center",
    load: () => import("@/components/buttons/shimmer-button/ShimmerButton") as never,
    controls: [
      { kind: "text", name: "children", label: "text", value: "Get started" },
      { kind: "number", name: "speed", min: 0.8, max: 8, step: 0.2, value: 3 },
      { kind: "color", name: "color", value: "#fbdd74" },
      { kind: "color", name: "secondaryColor", value: "#4fc4cf" },
    ],
  },
  {
    id: "hold-button",
    category: "button",
    name: "Hold Button",
    tag: "HoldButton",
    stage: "center",
    load: () => import("@/components/buttons/hold-button/HoldButton") as never,
    controls: [
      { kind: "text", name: "children", label: "text", value: "Hold to delete" },
      { kind: "number", name: "duration", min: 0.4, max: 3, step: 0.1, value: 1.2 },
      { kind: "color", name: "color", value: "#f43f5e" },
    ],
  },
];

export function defaultProps(config: PlaygroundConfig) {
  return Object.fromEntries(
    config.controls.map((control) => [control.name, control.value]),
  ) as Record<string, unknown>;
}
