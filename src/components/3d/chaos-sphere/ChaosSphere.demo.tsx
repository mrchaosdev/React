import { useState } from "react";
import { ChaosSphere, type ChaosSphereTone } from "./ChaosSphere";

const states: Array<{
  label: string;
  bpm: number;
  amplitude: number;
  tone: ChaosSphereTone;
  busy: boolean;
}> = [
  { label: "Resting", bpm: 54, amplitude: 0.035, tone: "neutral", busy: false },
  { label: "Thinking", bpm: 104, amplitude: 0.085, tone: "neutral", busy: true },
  { label: "Complete", bpm: 62, amplitude: 0.06, tone: "positive", busy: false },
];

export default function ChaosSphereDemo() {
  const [stateIndex, setStateIndex] = useState(1);
  const [impulse, setImpulse] = useState(0);
  const state = states[stateIndex];

  return (
    <div className="w-full max-w-2xl overflow-hidden rounded-[var(--radius-xl)] border border-[var(--border)] bg-[var(--surface)]">
      <div className="relative bg-[radial-gradient(circle_at_center,color-mix(in_oklab,var(--primary)_12%,transparent),transparent_62%)]">
        <ChaosSphere
          bpm={state.bpm}
          amplitude={state.amplitude}
          tone={state.tone}
          busy={state.busy}
          impulse={impulse}
          height={360}
          ariaLabel={`AI pulse sphere: ${state.label.toLowerCase()}`}
        />
        <p className="pointer-events-none absolute bottom-4 left-0 w-full text-center font-mono text-[10px] tracking-[0.2em] text-[var(--muted)] uppercase">
          drag to rotate
        </p>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-2 border-t border-[var(--border)] p-3">
        {states.map((item, index) => (
          <button
            key={item.label}
            type="button"
            onClick={() => setStateIndex(index)}
            className={`rounded-full border px-3 py-1.5 font-mono text-[11px] uppercase transition-colors ${
              stateIndex === index
                ? "border-[var(--primary)] bg-[var(--primary)] text-[var(--background)]"
                : "border-[var(--border)] text-[var(--muted)] hover:text-[var(--foreground)]"
            }`}
          >
            {item.label}
          </button>
        ))}
        <button
          type="button"
          onClick={() => setImpulse((value) => value + 1)}
          className="rounded-full border border-[var(--border)] px-3 py-1.5 font-mono text-[11px] text-[var(--muted)] uppercase transition-colors hover:text-[var(--foreground)]"
        >
          Fire ripple
        </button>
      </div>
    </div>
  );
}
