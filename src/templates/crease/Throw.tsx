import { useEffect, useRef, useState, type PointerEvent } from "react";
import { cn } from "@/lib/cn";
import { WEIGHTS, WEIGHT_NOTE, flight, type Paper } from "./papers";

/** Drawing units per metre. The hall is 20 metres of a 1200 wide board. */
const M = 53;
const LEFT = 108;
/** The board starts this far down: nothing flies higher. */
const TOP = 70;
const FLOOR = 400;
const px = (x: number) => LEFT + x * M;
const py = (y: number) => FLOOR - y * M;

type Shot = { weight: number; path: ReturnType<typeof flight>; far: number };
const trail = (path: Shot["path"]) => path.filter((_, i) => i % 6 === 0).map(({ x, y }, i) => `${i ? "L" : "M"}${px(x).toFixed(1)} ${py(y).toFixed(1)}`).join("");

/** Pull the aeroplane back and let go. How far it gets depends on the weight of the paper. */
export function Throw({ paper, weight, onWeight, still }: { paper: Paper; weight: number; onWeight: (weight: number) => void; still: boolean }) {
  const [speed, setSpeed] = useState(5);
  const [angle, setAngle] = useState(6);
  const [shots, setShots] = useState<Shot[]>([]);
  const [flying, setFlying] = useState(false);
  const svg = useRef<SVGSVGElement>(null);
  const plane = useRef<SVGGElement>(null);
  const line = useRef<SVGPathElement>(null);
  const frame = useRef(0);
  const [pulling, setPulling] = useState(false);
  const last = shots[0];

  const rest = { x: px(0) - Math.cos((angle * Math.PI) / 180) * speed * 5, y: py(1.7) + Math.sin((angle * Math.PI) / 180) * speed * 5 };

  useEffect(() => () => cancelAnimationFrame(frame.current), []);

  const launch = () => {
    if (flying) return;
    const path = flight(weight, speed, angle);
    const shot = { weight, path, far: path[path.length - 1].x };
    const done = () => { setShots((all) => [shot, ...all.filter((item) => item.weight !== weight)]); setFlying(false); };
    if (still) return done();
    setFlying(true);
    line.current?.setAttribute("d", trail(path));
    const length = line.current?.getTotalLength() ?? 0;
    line.current?.setAttribute("stroke-dasharray", `${length}`);
    const begin = performance.now();
    const tick = (time: number) => {
      const i = Math.min(path.length - 1, Math.max(0, Math.round(((time - begin) / 1000) * 120 * 1.25)));
      const { x, y, a } = path[i];
      plane.current?.setAttribute("transform", `translate(${px(x)} ${py(y) - 6}) rotate(${(-a * 180) / Math.PI})`);
      line.current?.setAttribute("stroke-dashoffset", `${length * (1 - i / (path.length - 1))}`);
      if (i < path.length - 1) frame.current = requestAnimationFrame(tick);
      else frame.current = window.setTimeout(done, 350);
    };
    frame.current = requestAnimationFrame(tick);
  };

  const pull = (event: PointerEvent) => {
    const box = svg.current?.getBoundingClientRect();
    if (!pulling || !box) return;
    const scale = 1200 / box.width;
    const dx = px(0) + 30 - (event.clientX - box.left) * scale;
    const dy = (event.clientY - box.top) * scale + TOP - py(1.7);
    setSpeed(Math.round(Math.min(8, Math.max(2, Math.hypot(dx, dy) / 11)) * 10) / 10);
    setAngle(Math.round(Math.min(45, Math.max(-15, (Math.atan2(dy, Math.max(4, dx)) * 180) / Math.PI))));
  };

  const landed = !flying && last ? last.path[last.path.length - 1] : null;
  const best = Math.max(...shots.map((shot) => shot.far), 0);

  return (
    <div>
      <div className="max-sm:-mx-5 max-sm:overflow-x-auto">
        <svg ref={svg} viewBox={`0 ${TOP} 1200 ${450 - TOP}`} className="w-full touch-none max-sm:w-[190%] max-sm:touch-pan-x" onPointerMove={pull}
          onPointerUp={() => { if (pulling) { setPulling(false); launch(); } }} onPointerCancel={() => setPulling(false)} role="img"
          aria-label={last ? `The last throw went ${last.far.toFixed(1)} metres` : "A paper aeroplane waiting to be thrown"}>
          <path d={`M0 ${FLOOR}H1200`} stroke="var(--foreground)" strokeWidth="3" />
          {Array.from({ length: 21 }, (_, i) => (
            <g key={i}>
              <path d={`M${px(i)} ${FLOOR}v${i % 5 ? 9 : 18}`} stroke="var(--foreground)" strokeWidth="2" />
              {i % 5 === 0 ? <text x={px(i)} y={FLOOR + 42} textAnchor="middle" fontSize="20" fontWeight="600" fill="var(--foreground)">{i} m</text> : null}
            </g>
          ))}
          {shots.map((shot, i) => (
            <g key={shot.weight} opacity={i && !flying ? 0.55 : flying ? 0.4 : 1}>
              <path d={trail(shot.path)} fill="none" stroke="var(--front)" strokeWidth="3" strokeDasharray="2 9" strokeLinecap="round" />
              <path d={`M${px(shot.far)} ${FLOOR}v-34`} stroke="var(--front)" strokeWidth="3" />
              <text x={px(shot.far)} y={FLOOR - 42 - (i % 2) * 22} textAnchor="middle" fontSize="19" fontWeight="600" fill="var(--foreground)">{shot.weight} g</text>
            </g>
          ))}
          <path ref={line} fill="none" stroke="var(--front)" strokeWidth="4" visibility={flying ? "visible" : "hidden"} />
          {!flying ? <path d={`M${rest.x} ${rest.y}L${px(0) + Math.cos((angle * Math.PI) / 180) * speed * 13} ${py(1.7) - Math.sin((angle * Math.PI) / 180) * speed * 13}`} stroke="var(--foreground)" strokeWidth="2.500" strokeDasharray="6 7" /> : null}
          <g ref={plane} transform={`translate(${rest.x} ${rest.y}) rotate(${-angle})`} className={cn(!flying && "cursor-grab")} onPointerDown={(event) => { if (!flying) { setPulling(true); svg.current?.setPointerCapture(event.pointerId); } }}>
            <circle r="46" fill="transparent" />
            <Dart paper={paper} />
          </g>
          {landed ? <g transform={`translate(${px(landed.x)} ${FLOOR - 14}) rotate(4)`}><Dart paper={paper} /></g> : null}
        </svg>
      </div>

      <div className="mt-8 grid gap-x-12 gap-y-8 lg:grid-cols-[1.3fr_1fr]">
        <div>
          <div role="radiogroup" aria-label="Paper weight" className="flex flex-wrap gap-2">
            {WEIGHTS.map((grams) => (
              <button key={grams} type="button" role="radio" aria-checked={grams === weight} onClick={() => onWeight(grams)}
                className={cn("rounded-md px-4 py-2 text-lg font-semibold tabular-nums transition-colors", grams === weight ? "bg-[var(--front)] text-[var(--on)]" : "bg-white hover:bg-[var(--back)] hover:text-[var(--on-back)]")}>
                {grams} g
              </button>
            ))}
          </div>
          <p className="mt-4 max-w-[44ch] text-lg">{WEIGHT_NOTE[weight]}</p>
          <p className="mt-4 text-[var(--muted)]" aria-live="polite">
            {last ? `${last.weight} g went ${last.far.toFixed(1)} m. ${shots.length > 1 ? `Your best is ${best.toFixed(1)} m.` : "Try another weight."}` : "Grams are for one square metre. The flight is worked out from weight, lift and drag."}
          </p>
        </div>
        <div className="grid gap-4">
          <label className="grid grid-cols-[7rem_1fr] items-center gap-4 font-semibold">How hard
            <input type="range" className="cr-range w-full" min={2} max={8} step={0.1} value={speed} onChange={(event) => setSpeed(Number(event.target.value))} aria-valuetext={`${speed} metres a second`} />
          </label>
          <label className="grid grid-cols-[7rem_1fr] items-center gap-4 font-semibold">How high
            <input type="range" className="cr-range w-full" min={-15} max={45} value={angle} onChange={(event) => setAngle(Number(event.target.value))} aria-valuetext={`${angle} degrees`} />
          </label>
          <button type="button" onClick={launch} disabled={flying} className="cr-button justify-self-start">Throw it</button>
        </div>
      </div>
    </div>
  );
}

/** Side on: the near wing, the far wing and the keel. The nose is ahead of the origin. */
function Dart({ paper }: { paper: Paper }) {
  return (
    <g transform="scale(1.35)">
      <path d="M44 0L-34 -15L-28 -2Z" fill={paper.back} />
      <path d="M44 0L-30 -2L-24 17Z" fill={paper.front} style={{ filter: "brightness(.78)" }} />
      <path d="M44 0L-40 -7L-30 1Z" fill={paper.front} />
    </g>
  );
}
