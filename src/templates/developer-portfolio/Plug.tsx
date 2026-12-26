import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/cn";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { Cluster, ROWS, type Machine, type Second } from "./cluster";

const INK = "#0b1f17";
const RED = "#c42408";

type Seen = { off: number[]; history: Second[] };

/** Where a machine sits, in fractions of the stage. Rows run left to right, or top to bottom on a phone. */
function place(machine: Machine | undefined, tall: boolean) {
  if (!machine) return tall ? { x: 0.5, y: 0 } : { x: 0, y: 0.5 };
  const across = (machine.slot + 0.5) / ROWS[machine.row].count;
  const along = tall ? [0.17, 0.5, 0.83][machine.row] : [0.2, 0.53, 0.86][machine.row];
  return tall ? { x: across, y: along } : { x: along, y: across };
}

/** The site you can switch off, machine by machine, and the graph of what your visitors notice. */
export function Plug() {
  const [cluster] = useState(() => new Cluster());
  const [seen, setSeen] = useState<Seen>({ off: cluster.machines.map(() => 0), history: [...cluster.history] });
  const canvas = useRef<HTMLCanvasElement>(null);
  const tall = useMediaQuery("(max-width: 767px)");
  const calm = useReducedMotion();

  useEffect(() => {
    const node = canvas.current!;
    const pen = node.getContext("2d")!;
    let raf = 0;
    let last = 0;
    let told = 0;

    const draw = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = node.clientWidth;
      const h = node.clientHeight;
      if (node.width !== Math.round(w * dpr) || node.height !== Math.round(h * dpr)) {
        node.width = Math.round(w * dpr);
        node.height = Math.round(h * dpr);
      }
      pen.setTransform(dpr, 0, 0, dpr, 0, 0);
      pen.clearRect(0, 0, w, h);
      const spot = (id: number) => {
        const at = place(cluster.machines[id], tall);
        return { x: at.x * w, y: at.y * h };
      };
      const line = (from: number, to: number) => {
        const a = spot(from);
        const b = spot(to);
        const mid = tall ? (a.y + b.y) / 2 : (a.x + b.x) / 2;
        return { a, b, c: tall ? { x: a.x, y: mid } : { x: mid, y: a.y }, d: tall ? { x: b.x, y: mid } : { x: mid, y: b.y } };
      };
      pen.lineWidth = 1.5;
      for (const machine of cluster.machines) {
        const before = machine.row ? cluster.machines.filter((m) => m.row === machine.row - 1).map((m) => m.id) : [-1];
        for (const id of before) {
          const dead = machine.off > 0 || (id >= 0 && cluster.machines[id].off > 0);
          const { a, b, c, d } = line(id, machine.id);
          pen.strokeStyle = dead ? "rgba(11,31,23,.12)" : "rgba(11,31,23,.34)";
          pen.beginPath();
          pen.moveTo(a.x, a.y);
          pen.bezierCurveTo(c.x, c.y, d.x, d.y, b.x, b.y);
          pen.stroke();
        }
      }
      if (calm) return;
      for (const request of cluster.requests) {
        const { a, b, c, d } = line(request.from, request.to);
        const t = request.at;
        const u = 1 - t;
        const x = u * u * u * a.x + 3 * u * u * t * c.x + 3 * u * t * t * d.x + t * t * t * b.x;
        const y = u * u * u * a.y + 3 * u * u * t * c.y + 3 * u * t * t * d.y + t * t * t * b.y;
        const fall = request.lost * request.lost * 260;
        pen.fillStyle = request.lost || request.tried ? RED : INK;
        pen.globalAlpha = request.lost ? Math.max(0, 1 - request.lost / 0.7) : 1;
        pen.beginPath();
        pen.arc(x, y + fall, request.lost ? 6 : 4.5, 0, Math.PI * 2);
        pen.fill();
      }
      pen.globalAlpha = 1;
    };

    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      cluster.step(dt);
      draw();
      if (now - told > 250) {
        told = now;
        setSeen({ off: cluster.machines.map((m) => m.off), history: [...cluster.history] });
      }
    };
    // stops when it is off screen, so it does not run behind the rest of the page
    const watch = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(raf);
      if (!entry.isIntersecting) return;
      last = performance.now();
      raf = requestAnimationFrame(tick);
    });
    watch.observe(node);
    return () => {
      watch.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [calm, cluster, tall]);

  const off = seen.off.filter((left) => left > 0).length;
  const cut = ROWS.some((_, row) => cluster.machines.filter((m) => m.row === row).every((m) => seen.off[m.id] > 0));
  const latest = seen.history.at(-1);
  const flip = (id: number) => {
    cluster.toggle(id);
    setSeen((old) => ({ ...old, off: cluster.machines.map((m) => m.off) }));
  };

  return (
    <>
      <div className="relative min-h-[27rem] flex-1 max-md:mx-3">
        <canvas ref={canvas} aria-hidden className="absolute inset-0 size-full" />
        {cluster.machines.map((machine) => {
          const at = place(machine, tall);
          const left = seen.off[machine.id];
          return (
            <button
              key={machine.id}
              type="button"
              aria-pressed={left > 0}
              aria-label={`${machine.name}, ${left > 0 ? "off. Switch on" : "on. Switch off"}`}
              onClick={() => flip(machine.id)}
              style={{ left: `${at.x * 100}%`, top: `${at.y * 100}%` }}
              className={cn(
                "absolute grid h-16 w-[5.2rem] -translate-1/2 content-center rounded-lg text-center text-sm leading-tight font-medium transition-[scale,background-color] duration-150 hover:scale-105 focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-[#0b1f17] active:scale-95 md:h-[4.75rem] md:w-36 md:text-lg",
                left > 0 ? "border-2 border-dashed border-[#c42408] bg-[#b9e5cf] text-[#8f1a05]" : "border-2 border-[#0b1f17] bg-[#0b1f17] text-[#d9f7e8]",
              )}
            >
              {machine.name}
              <span className="text-xs font-normal tabular-nums md:text-sm">{left > 0 ? `back in ${Math.ceil(left)}` : "running"}</span>
            </button>
          );
        })}
      </div>

      <div className="grid gap-x-10 gap-y-5 px-5 pt-8 pb-20 sm:px-8 md:grid-cols-[1fr_minmax(0,46rem)] md:items-end">
        <div>
          <p role="status" className="max-w-md text-xl leading-snug font-medium text-balance">
            {cut
              ? "You took out a whole row, so the site is down. This is when my phone rings."
              : off === 0
                ? "Every machine is running. Click one to switch it off."
                : `${off} off, and visitors still get their page. Keep going.`}
          </p>
          <button type="button" disabled={!off} onClick={() => cluster.restore()} className="mt-3 min-h-11 text-lg underline decoration-2 underline-offset-6 disabled:opacity-0">Switch them all on</button>
        </div>
        <Minute history={seen.history} latest={latest} />
      </div>
    </>
  );
}

function Minute({ history, latest }: { history: Second[]; latest?: Second }) {
  const [at, setAt] = useState(-1);
  const shown = at >= 0 ? history[at] : latest;
  const top = Math.max(20, ...history.map((second) => second.served + second.lost));
  return (
    <figure>
      <figcaption className="flex flex-wrap justify-between gap-x-6 text-base">
        <span className="flex gap-5">
          <span><i aria-hidden className="mr-2 inline-block size-3 bg-[#0b1f17]" />Answered</span>
          <span><i aria-hidden className="mr-2 inline-block size-3 bg-[#c42408]" />Lost</span>
        </span>
        <span className="tabular-nums">
          {shown ? `${at >= 0 ? `${history.length - at} s ago` : "Now"}: ${shown.served} answered, ${shown.lost} lost, ${Math.round(shown.ms)} ms` : "Starting"}
        </span>
      </figcaption>
      <div aria-hidden className="mt-3 flex h-20 items-end justify-end gap-[2px] border-b-2 border-[#0b1f17]" onPointerLeave={() => setAt(-1)}>
        {history.map((second, i) => (
          <span key={i} onPointerEnter={() => setAt(i)} className="flex h-full max-w-[calc(100%/60)] flex-1 flex-col justify-end gap-[2px]">
            {second.lost ? <span className="shrink-0 rounded-t-[2px] bg-[#c42408]" style={{ height: `${(second.lost / top) * 92}%` }} /> : null}
            {second.served ? <span className={cn("shrink-0 bg-[#0b1f17]", !second.lost && "rounded-t-[2px]")} style={{ height: `${(second.served / top) * 92}%` }} /> : null}
          </span>
        ))}
      </div>
      <p className="mt-2 text-base">Requests each second, over the last minute. A simulation running in this page.</p>
    </figure>
  );
}
