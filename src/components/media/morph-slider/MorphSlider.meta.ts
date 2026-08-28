import type { ComponentMeta } from "@/types/component";

export const morphSliderMeta: ComponentMeta = {
  id: "morph-slider",
  name: "Morph Slider",
  description:
    "WebGL slider that melts between images with a displacement transition — drag, arrow keys or the dots to switch, four distortion modes built in.",
  category: "media",
  tags: ["slider", "carousel", "webgl", "shader", "transition", "gallery"],
  engine: "canvas",
  difficulty: "hard",
  status: "stable",
  performance: "heavy",
  mobile: "reduced",
  reducedMotion: true,
  dependencies: ["ogl", "gsap"],
  featured: true,
  inspiredBy: ["React Bits — MorphSlider"],
  usage: `  return (
    <div style={{ height: 420 }}>
      <MorphSlider
        items={[
          { image: "/one.jpg", caption: "One" },
          { image: "/two.jpg", caption: "Two" },
        ]}
        transition="melt"
        autoplay
      />
    </div>
  );`,
  props: [
    { name: "items", type: "{ image: string; caption?: string }[]" },
    { name: "transition", type: '"melt" | "ripple" | "shear" | "swirl"', default: "melt" },
    { name: "duration", type: "number", default: "1.1" },
    { name: "intensity", type: "number", default: "0.55" },
    { name: "scale", type: "number", default: "2.4", description: "Noise scale — melt mode only." },
    { name: "aberration", type: "number", default: "0.35", description: "Chromatic split during the transition." },
    { name: "drift", type: "number", default: "0.4", description: "Idle UV wobble." },
    { name: "autoplay", type: "boolean", default: "false" },
    { name: "autoplayDelay", type: "number", default: "4" },
    { name: "loop", type: "boolean", default: "true" },
    { name: "overlayColor", type: "string", default: "#000000" },
  ],
  notes: [
    "All four transition modes (melt, ripple from the pointer, shear, swirl) live in one fragment shader, picked at runtime by a uMode uniform — same 'sample both textures, blend by a distorted mask' shape underneath each one, so there's no program-swap cost switching between them.",
    "The imperative MorphEngine class (not a hooks-only component) is intentional: uProgress is scrubbed directly by drag and only ever animated with GSAP, never through React state — re-rendering on every drag pixel would be the wrong tool here.",
    "The <div> hosting the canvas only mounts while the slider is in view (same convention as Globe/SwarmCursor) and the GL context is explicitly lost on unmount.",
    "Default items are generated gradient placeholders (no network image dependency) — pass real photos via the items prop.",
  ],
};
