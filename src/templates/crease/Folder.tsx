import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { cn } from "@/lib/cn";
import { Sheet, dart, envelope, letter } from "./fold";
import type { Paper } from "./papers";

const FOLDS = [
  { id: "dart", name: "Dart", make: () => dart(2.7, 1.9), rest: [-44, -24, 14], steps: ["Fold the two front corners to the middle.", "Do it again. The nose gets sharp.", "Fold it in half, away from you.", "Fold both wings down level. Done."] },
  { id: "envelope", name: "Envelope", make: () => envelope(2), rest: [-24, 0, 45], steps: ["Start with a square, on its point. Fold one corner in.", "The opposite corner next.", "Now the bottom one.", "Put the letter in, then close the top."] },
  { id: "letter", name: "Letter", make: () => letter(1.5, 2.12), rest: [-30, -22, 8], steps: ["Bring the bottom third up.", "Bring the top third down over it."] },
] as const;

function Model({ make, rest, paper, at, spin }: { make: () => ReturnType<typeof dart>; rest: readonly number[]; paper: Paper; at: number; spin: React.RefObject<{ x: number; y: number }> }) {
  const sheet = useMemo(() => new Sheet(make()), [make]);
  useEffect(() => () => sheet.geometry.dispose(), [sheet]);
  const group = useRef<THREE.Group>(null);
  const shown = useRef(at);
  useFrame((_, delta) => {
    if (!group.current) return;
    shown.current += (at - shown.current) * (1 - Math.exp(-delta * 12));
    const rad = Math.PI / 180;
    group.current.rotation.set((rest[0] + spin.current.y) * rad, (rest[1] + spin.current.x) * rad, rest[2] * rad, "XYZ");
    sheet.fold(shown.current, group.current.quaternion);
  });
  return (
    <group ref={group}>
      <mesh geometry={sheet.geometry} frustumCulled={false}><meshBasicMaterial color={paper.front} vertexColors toneMapped={false} /></mesh>
      <mesh geometry={sheet.geometry} frustumCulled={false}><meshBasicMaterial color={paper.back} vertexColors toneMapped={false} side={THREE.BackSide} /></mesh>
    </group>
  );
}

/** Three things to fold, one slider, and a sheet you can turn round. */
export function Folder({ paper }: { paper: Paper }) {
  const [which, setWhich] = useState(0);
  const [at, setAt] = useState(1.5);
  const spin = useRef({ x: 0, y: 0 });
  const drag = useRef<{ x: number; y: number } | null>(null);
  const fold = FOLDS[which];
  const step = Math.min(fold.steps.length - 1, Math.floor(at + 0.001));

  return (
    <div className="grid items-center gap-x-12 gap-y-8 lg:grid-cols-[1.35fr_1fr]">
      <div
        className="relative aspect-[5/4] cursor-grab touch-pan-y active:cursor-grabbing max-sm:-mx-5"
        onPointerDown={(event) => { drag.current = { x: event.clientX, y: event.clientY }; event.currentTarget.setPointerCapture(event.pointerId); }}
        onPointerMove={(event) => {
          if (!drag.current) return;
          spin.current.x += (event.clientX - drag.current.x) * 0.5;
          spin.current.y = Math.max(-60, Math.min(60, spin.current.y + (event.clientY - drag.current.y) * 0.4));
          drag.current = { x: event.clientX, y: event.clientY };
        }}
        onPointerUp={() => { drag.current = null; }}
        onPointerCancel={() => { drag.current = null; }}
      >
        <Canvas flat dpr={[1, 2]} camera={{ fov: 30, position: [0, 0, 5.2] }} aria-label={`A sheet of paper being folded into a ${fold.name.toLowerCase()}`} role="img">
          <Model key={fold.id} make={fold.make} rest={fold.rest} paper={paper} at={at} spin={spin} />
        </Canvas>
      </div>
      <div>
        <div role="tablist" aria-label="What to fold" className="flex flex-wrap gap-x-7 gap-y-2 text-xl font-semibold">
          {FOLDS.map((item, i) => (
            <button key={item.id} type="button" role="tab" aria-selected={i === which} onClick={() => { setWhich(i); setAt(i === 0 ? 1.5 : 0.5); spin.current = { x: 0, y: 0 }; }}
              className={cn("border-b-4 pb-1 transition-colors", i === which ? "border-[var(--front)]" : "border-transparent text-[var(--muted)] hover:text-[var(--foreground)]")}>
              {item.name}
            </button>
          ))}
        </div>
        <ol className="mt-8 grid gap-1">
          {fold.steps.map((text, i) => (
            <li key={text}>
              <button type="button" onClick={() => setAt(i + 1)} aria-current={i === step ? "step" : undefined}
                className={cn("flex w-full gap-4 rounded-md px-3 py-2.5 text-left text-lg leading-snug transition-colors", i === step ? "bg-white" : "text-[var(--muted)] hover:text-[var(--foreground)]")}>
                <span className="w-4 shrink-0 font-semibold tabular-nums">{i + 1}</span>{text}
              </button>
            </li>
          ))}
        </ol>
        <label className="mt-6 block font-semibold">
          Fold it yourself
          <input type="range" min={0} max={fold.steps.length} step={0.01} value={at} onChange={(event) => setAt(Number(event.target.value))} className="cr-range mt-2 block w-full" aria-valuetext={`Step ${step + 1} of ${fold.steps.length}`} />
        </label>
        <p className="mt-3 text-[var(--muted)]">Drag the paper to look at the other side.</p>
      </div>
    </div>
  );
}
