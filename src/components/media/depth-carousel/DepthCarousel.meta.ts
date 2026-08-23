import type { ComponentMeta } from "@/types/component";

export const depthCarouselMeta: ComponentMeta = {
  id: "depth-carousel",
  name: "Depth Carousel",
  description:
    "Cards recede into depth on a 3D rail, with drag, keyboard and auto-advance — click a background card to bring it forward.",
  category: "media",
  tags: ["carousel", "slider", "gallery", "3d", "drag", "gsap"],
  engine: "gsap",
  difficulty: "hard",
  status: "stable",
  performance: "medium",
  mobile: "full",
  reducedMotion: true,
  dependencies: ["gsap"],
  featured: true,
  inspiredBy: ["React Bits — DepthCarousel"],
  props: [
    { name: "items", type: "({ image: string; alt?: string } | string)[]" },
    { name: "cardWidth", type: "number", default: "300" },
    { name: "cardHeight", type: "number", default: "380" },
    { name: "depth", type: "number", default: "220", description: "Z-distance between neighboring cards, px." },
    { name: "spread", type: "number", default: "90", description: "X-offset between neighboring cards, px." },
    { name: "tilt", type: "number", default: "22" },
    { name: "tiltDirection", type: '"left" | "right"', default: "right" },
    { name: "visibleCards", type: "number", default: "4" },
    { name: "falloff", type: "number", default: "0.2", description: "Brightness/blur falloff per card of depth." },
    { name: "autoplay", type: "boolean", default: "false" },
    { name: "autoplayDelay", type: "number", default: "3200" },
    { name: "loop", type: "boolean", default: "true" },
    { name: "onChange", type: "(index: number, item: { image, alt }) => void" },
  ],
  notes: [
    "Position is a float (posRef), not an integer \"current slide\" — dragging moves it continuously, so none of the per-card transform/opacity/filter/z-index can be a CSS transition without fighting the drag. All of it is written straight to each card's style every frame instead, exactly like the upstream source.",
    "Default items are generated gradient placeholders (no network image dependency) — pass real photos via the items prop.",
    "Wheel, drag and keyboard arrows all resolve through the same setFocus/tweenTo path, so a fling mid-drag and an arrow-key press animate identically.",
  ],
};
