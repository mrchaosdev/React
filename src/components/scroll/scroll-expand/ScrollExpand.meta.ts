import type { ComponentMeta } from "@/types/component";

export const scrollExpandMeta: ComponentMeta = {
  id: "scroll-expand",
  name: "Scroll Expand",
  description:
    "A rounded media frame that grows to full bleed as it scrolls through the viewport, with a title that fades out and a caption that fades in as it opens.",
  category: "scroll",
  tags: ["scroll", "media", "hero", "expand", "reveal", "image", "video"],
  engine: "css",
  difficulty: "medium",
  status: "stable",
  performance: "medium",
  mobile: "full",
  reducedMotion: true,
  dependencies: [],
  featured: true,
  inspiredBy: ["React Bits — ScrollExpand"],
  usage: `  return (
    <ScrollExpand
      src="/hero.jpg"
      title="Built to scale"
      scrollHint="Scroll"
      useWindowScroll
    >
      <h2>Every pixel, everywhere</h2>
      <p>The frame opens up as you scroll and hands the whole stage to your media.</p>
    </ScrollExpand>
  );`,
  props: [
    { name: "src", type: "string", description: "Image or video URL." },
    { name: "mediaType", type: '"image" | "video"', default: "image" },
    { name: "title", type: "string" },
    { name: "scrollHint", type: "string" },
    { name: "startWidth", type: "number", default: "42", description: "Frame width at rest, percent of the stage." },
    { name: "startHeight", type: "number", default: "58" },
    { name: "startRadius", type: "number", default: "24" },
    { name: "endRadius", type: "number", default: "0" },
    { name: "mediaZoom", type: "number", default: "1.35" },
    { name: "scrollDistance", type: "number", default: "1.2", description: "Viewport heights of scroll the expansion spans." },
    { name: "holdDistance", type: "number", default: "0.35" },
    { name: "smoothing", type: "number", default: "0.1", description: "Exponential-smoothing time constant, seconds. 0 disables it." },
    { name: "useWindowScroll", type: "boolean", default: "false", description: "Track window scroll instead of the component's own scroll container." },
  ],
  notes: [
    "Ported from React Bits' JS-CSS variant — plain DOM refs and one requestAnimationFrame loop, no motion library. The dependency ladder (blueprint §5) doesn't need to go any higher than CSS for this.",
    "The clip-path inset percentages and media scale are computed straight from scroll progress each frame — no CSS transition, so it stays exactly in sync with the scrollbar instead of chasing it.",
    "Reduced motion snaps straight to the resolved progress on every scroll event instead of easing toward it — same shape on screen, no smoothing.",
  ],
};
