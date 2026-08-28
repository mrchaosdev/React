import type { ComponentMeta } from "@/types/component";

export const globeMeta: ComponentMeta = {
  id: "globe",
  name: "Globe",
  description:
    "Dot-matrix globe on an even Fibonacci-sphere layout, auto-rotating with drag to spin it further. The one component here that actually needs Three.js.",
  category: "3d",
  tags: ["globe", "3d", "sphere", "webgl", "three", "interactive"],
  engine: "three",
  difficulty: "hard",
  status: "stable",
  performance: "heavy",
  mobile: "reduced",
  reducedMotion: true,
  dependencies: ["three", "@react-three/fiber", "@react-three/drei"],
  featured: true,
  usage: `  return (
    <div className="size-80">
      <Globe />
    </div>
  );`,
  props: [
    { name: "points", type: "number", default: "900", description: "Dots on the sphere surface." },
    { name: "radius", type: "number", default: "1.6" },
    { name: "color", type: "string", default: "--primary token" },
    { name: "dotSize", type: "number", default: "0.045" },
    { name: "autoRotateSpeed", type: "number", default: "0.15", description: "Radians/second while idle. 0 disables idle spin." },
    { name: "drag", type: "boolean", default: "true", description: "Pointer drag-to-rotate via OrbitControls." },
  ],
  notes: [
    "Points sit on a Fibonacci sphere, not a lat/long grid — density stays even at the poles instead of bunching up.",
    "The far hemisphere fades on its own via scene fog (points there are simply further from the camera) — no per-frame visibility computation.",
    "The <Canvas> only mounts while the globe is in view and unmounts once it scrolls out, so the WebGL context and render loop don't exist at all off-screen.",
    "Idle auto-rotation stops under reduced motion; drag stays live since it is direct 1:1 user input, not ambient motion.",
    "The only component in the library on the Three.js / R3F / drei stack — the dependency ladder (blueprint §5) reserves that tier for exactly this case.",
  ],
};
