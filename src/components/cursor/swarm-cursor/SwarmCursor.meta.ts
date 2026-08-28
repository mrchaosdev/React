import type { ComponentMeta } from "@/types/component";

export const swarmCursorMeta: ComponentMeta = {
  id: "swarm-cursor",
  name: "Swarm Cursor",
  description:
    "A flocking particle swarm that chases the pointer, jostles for space and drifts apart at rest — click to scatter it.",
  category: "cursor",
  tags: ["cursor", "swarm", "particles", "webgl", "pointer", "metaball", "interactive"],
  engine: "canvas",
  difficulty: "hard",
  status: "stable",
  performance: "heavy",
  mobile: "disabled",
  reducedMotion: true,
  dependencies: ["ogl"],
  featured: true,
  inspiredBy: ["React Bits — SwarmCursor"],
  usage: `  return (
    <div style={{ position: "relative", width: "100%", height: 400 }}>
      <SwarmCursor color="#ffffff" accentColor="#67e8f9" scatterOnClick>
        <p>Move the pointer here</p>
      </SwarmCursor>
    </div>
  );`,
  props: [
    { name: "color", type: "string", default: "#ffffff" },
    { name: "accentColor", type: "string", default: "#ffffff" },
    { name: "count", type: "number", default: "18", description: "Up to 120." },
    { name: "size", type: "number", default: "4.5" },
    { name: "merge", type: "number", default: "0.7", description: "Field threshold — lower merges particles sooner." },
    { name: "glow", type: "number", default: "0.85" },
    { name: "spread", type: "number", default: "120", description: "Orbit radius around the pointer." },
    { name: "separation", type: "number", default: "0.22" },
    { name: "speed", type: "number", default: "1.9" },
    { name: "wander", type: "number", default: "0.28", description: "Perlin-noise drift mixed into the steering." },
    { name: "trail", type: "number", default: "0.28", description: "Seconds of decaying trail behind each particle." },
    { name: "scatterOnClick", type: "boolean", default: "true" },
  ],
  notes: [
    "Two shader passes, not per-particle DOM/canvas draws: a field pass additively splats every particle (and its trail) as a soft gaussian into a render target, then a composite pass thresholds that field with smoothstep — that second pass is what makes close particles visually fuse into one blob instead of just overlapping circles.",
    "ogl instead of the Three.js/R3F stack already in this library (used by Globe) — this only needs two shader programs and one render target, and pulling in the full R3F stack for that would be reaching further than the effect needs. ogl is a ~30KB WebGL wrapper built for exactly this scale.",
    "The <canvas> only mounts while the container is in view (same convention as Globe/Particles/Starfield) and the WebGL context is explicitly lost on unmount.",
    "Steering is a wander-orbit blend, not simple attraction: each particle picks a noise-driven orbit radius around the pointer and gets pulled toward that ring rather than the pointer itself, which is what keeps the swarm loose instead of collapsing into a single point.",
  ],
  a11y: [
    "Fully decorative and pointer-only — mobile gets a static version with the effect disabled, per `mobile: disabled`.",
  ],
};
