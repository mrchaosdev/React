import { useState } from "react";
import { PointMorph, type PointStage } from "./PointMorph";

const NAMES = ["Umbrella", "Camera", "Suitcase", "Television", "Key"];
const STAGES: PointStage[] = NAMES.map((name) => ({ shape: `/points/${name.toLowerCase()}.bin`, y: 0.08 }));

export default function PointMorphDemo() {
  const [index, setIndex] = useState(0);
  return (
    <div className="relative h-[34rem] w-full">
      <PointMorph stages={STAGES} progress={index} label={`${NAMES[index]}, drawn in dots`} />
      <div className="absolute inset-x-0 bottom-4 flex flex-wrap justify-center gap-1">
        {NAMES.map((name, i) => (
          <button
            key={name}
            type="button"
            aria-pressed={i === index}
            onClick={() => setIndex(i)}
            className="rounded-[var(--radius-sm)] px-3 py-1.5 text-sm text-[var(--muted)] hover:text-[var(--foreground)] focus-visible:outline-2 focus-visible:outline-[var(--primary)] aria-pressed:bg-[var(--foreground)] aria-pressed:text-[var(--background)]"
          >
            {name}
          </button>
        ))}
      </div>
    </div>
  );
}
