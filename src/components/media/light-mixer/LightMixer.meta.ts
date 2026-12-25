import type { ComponentMeta } from "@/types/component";

export const lightMixerMeta: ComponentMeta = {
  id: "light-mixer",
  name: "Light Mixer",
  description: "A rendered photo you can relight. Click a lamp to switch it, then change its colour and brightness.",
  category: "media",
  tags: ["blender", "light", "webgl", "image", "interactive", "render"],
  engine: "canvas",
  difficulty: "hard",
  status: "stable",
  performance: "medium",
  mobile: "full",
  reducedMotion: true,
  dependencies: ["ogl"],
  featured: true,
  usage: `<LightMixer
  alt="A desk at night"
  lights={[
    { src: "/images/room/window.webp", label: "Moonlight", color: "#7fa4ff", level: 0.35 },
    { src: "/images/room/lamp.webp", label: "Desk lamp", color: "#ffb469", x: 23.5, y: 33 },
    { src: "/images/room/tv.webp", label: "Television", color: "#9fe0ff", x: 78, y: 67 },
  ]}
/>`,
  props: [
    { name: "lights", type: "MixerLight[]", description: "Up to four passes: src, label, color, level (0–2), on, and x/y in percent to make the lamp clickable." },
    { name: "alt", type: "string", description: "What the picture shows." },
    { name: "width", type: "number", default: "1920", description: "Pixel width of the passes." },
    { name: "height", type: "number", default: "1080" },
    { name: "controls", type: "boolean", default: "true", description: "Colour and brightness controls under the picture." },
  ],
  notes: [
    "Render the scene once per light, in white, from a camera that does not move. blender/room.py does this.",
    "Passes are added in linear light, so the mix matches what Blender would render with all of them on.",
    "Draws only while a light is changing. Without WebGL the first pass shows as a plain image.",
  ],
};
