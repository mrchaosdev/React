import { ProductTurntable } from "./ProductTurntable";

// rendered by blender/turntable.py
const FRAMES = Array.from({ length: 48 }, (_, i) => `/images/turntable/${String(i).padStart(2, "0")}.webp`);

export default function ProductTurntableDemo() {
  return <ProductTurntable frames={FRAMES} start={3} label="Film camera, drag to turn" className="max-w-4xl" />;
}
