import { Fragment, useEffect, useRef, useState, type PointerEvent } from "react";
import { compare } from "./diff";
import { level, take, type Bucket } from "./limiter";
import { findRoute } from "./route";

const button = "h-11 bg-[var(--foreground)] px-4 text-sm font-semibold text-[var(--background)] transition-transform active:scale-[.98]";

/** Draw walls, drag the two ends, and the route follows. */
export function RouteDemo() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [grid, setGrid] = useState({ columns: 0, rows: 0, cell: 28 });
  const [walls, setWalls] = useState<Set<number>>(new Set());
  const [ends, setEnds] = useState<[number, number]>([0, 0]);
  const hand = useRef<"start" | "end" | "draw" | "rub" | null>(null);
  const { columns, rows, cell } = grid;
  const { path, looked } = columns ? findRoute(walls, columns, rows, ends[0], ends[1]) : { path: [], looked: [] };

  const lay = (columns: number, rows: number) => {
    const next = new Set<number>();
    for (let i = 1; i < 5; i++) {
      const x = Math.round((columns / 5) * i);
      const gap = i % 2 ? rows - 3 : 1;
      for (let y = 0; y < rows; y++) if (Math.abs(y - gap) > 1 && (y * 7 + i) % 11) next.add(y * columns + x);
    }
    setWalls(next);
    setEnds([Math.floor(rows / 2) * columns + 1, Math.floor(rows / 2) * columns + columns - 2]);
  };

  useEffect(() => {
    const node = canvas.current!;
    const fit = () => {
      const cell = node.clientWidth < 500 ? 22 : 28;
      const columns = Math.floor(node.clientWidth / cell);
      const rows = Math.floor(node.clientHeight / cell);
      setGrid((now) => {
        if (now.columns === columns && now.rows === rows) return now;
        lay(columns, rows);
        return { columns, rows, cell };
      });
    };
    const watch = new ResizeObserver(fit);
    watch.observe(node);
    return () => watch.disconnect();
  }, []);

  // draw it; the search spreads out from the start when the ends or walls change
  const key = path.join();
  useEffect(() => {
    const node = canvas.current!;
    const pen = node.getContext("2d")!;
    const ratio = Math.min(2, devicePixelRatio);
    node.width = node.clientWidth * ratio;
    node.height = node.clientHeight * ratio;
    pen.scale(ratio, ratio);
    const style = getComputedStyle(node);
    const [ink, accent] = [style.getPropertyValue("--ink"), style.getPropertyValue("--accent")];
    const calm = hand.current !== null || matchMedia("(prefers-reduced-motion: reduce)").matches;
    let frame = 0;
    let shown = calm ? Infinity : 0;
    const mid = (at: number) => [(at % columns) * cell + cell / 2, Math.floor(at / columns) * cell + cell / 2] as const;
    const draw = () => {
      pen.clearRect(0, 0, node.clientWidth, node.clientHeight);
      pen.fillStyle = accent;
      pen.globalAlpha = 0.17;
      for (const at of looked.slice(0, shown)) pen.fillRect((at % columns) * cell + 1, Math.floor(at / columns) * cell + 1, cell - 2, cell - 2);
      pen.globalAlpha = 1;
      pen.fillStyle = ink;
      for (const at of walls) pen.fillRect((at % columns) * cell + 1, Math.floor(at / columns) * cell + 1, cell - 2, cell - 2);
      const part = Math.max(0, shown - looked.length);
      if (path.length && part > 0) {
        pen.strokeStyle = accent;
        pen.lineWidth = cell * 0.34;
        pen.lineJoin = pen.lineCap = "round";
        pen.beginPath();
        for (const [i, at] of path.slice(0, Math.ceil(part / 3)).entries()) pen[i ? "lineTo" : "moveTo"](...mid(at));
        pen.stroke();
      }
      for (const [i, at] of ends.entries()) {
        const [x, y] = mid(at);
        pen.fillStyle = accent;
        pen.beginPath();
        pen.arc(x, y, cell * 0.62, 0, 7);
        pen.fill();
        pen.fillStyle = "#fff";
        pen.font = `700 ${cell * 0.62}px sans-serif`;
        pen.textAlign = "center";
        pen.textBaseline = "middle";
        pen.fillText(i ? "B" : "A", x, y + 1);
      }
      if (shown < looked.length + path.length * 3) {
        shown += Math.max(6, looked.length / 45);
        frame = requestAnimationFrame(draw);
      }
    };
    if (columns) draw();
    return () => cancelAnimationFrame(frame);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, walls, ends, grid]);

  const at = (event: PointerEvent<HTMLCanvasElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    const x = Math.min(columns - 1, Math.max(0, Math.floor((event.clientX - box.left) / cell)));
    const y = Math.min(rows - 1, Math.max(0, Math.floor((event.clientY - box.top) / cell)));
    return y * columns + x;
  };
  const near = (a: number, b: number) => Math.abs((a % columns) - (b % columns)) <= 1 && Math.abs(Math.floor(a / columns) - Math.floor(b / columns)) <= 1;
  const paint = (cellAt: number) => {
    const mode = hand.current;
    if (mode === "start" || mode === "end") {
      if (!walls.has(cellAt) && !ends.includes(cellAt)) setEnds((now) => (mode === "start" ? [cellAt, now[1]] : [now[0], cellAt]));
    } else if (!ends.includes(cellAt) && walls.has(cellAt) !== (mode === "draw")) {
      setWalls((now) => {
        const next = new Set(now);
        if (mode === "draw") next.add(cellAt);
        else next.delete(cellAt);
        return next;
      });
    }
  };

  return (
    <div className="flex h-full flex-col">
      <canvas
        ref={canvas}
        role="img"
        aria-label="A grid with walls. The shortest route from A to B is drawn through it."
        className="min-h-0 w-full flex-1 cursor-crosshair touch-none"
        onPointerDown={(event) => {
          event.currentTarget.setPointerCapture(event.pointerId);
          const spot = at(event);
          hand.current = near(spot, ends[0]) ? "start" : near(spot, ends[1]) ? "end" : walls.has(spot) ? "rub" : "draw";
          paint(spot);
        }}
        onPointerMove={(event) => hand.current && paint(at(event))}
        onPointerUp={() => { hand.current = null; }}
        onPointerCancel={() => { hand.current = null; }}
      />
      <div className="flex flex-wrap items-center justify-between gap-3 pt-4">
        <p aria-live="polite">{path.length ? <>Checked <b>{looked.length}</b> squares and found a route of <b>{path.length - 1}</b> steps.</> : <b>There is no way through. Rub out a wall.</b>}</p>
        <span className="flex gap-2">
          <button type="button" className={button} onClick={() => setWalls(new Set())}>Clear walls</button>
          <button type="button" className={button} onClick={() => lay(columns, rows)}>Start again</button>
        </span>
      </div>
    </div>
  );
}

export function DiffDemo() {
  const [before, setBefore] = useState("The van leaves the depot at seven and comes back before lunch. Drivers must call the office if they are late.");
  const [after, setAfter] = useState("The van leaves the depot at six and comes back before lunch. Drivers should send a message if they are more than ten minutes late.");
  const changes = compare(before, after);
  const box = "mt-2 block w-full flex-1 resize-none bg-[var(--sheet)] p-4 text-base leading-relaxed outline-offset-2 focus-visible:outline-2";
  return (
    <div className="grid h-full gap-4 lg:grid-rows-[1fr_1.2fr]">
      <div className="grid gap-4 md:grid-cols-2">
        <label className="flex min-h-40 flex-col font-semibold">Before<textarea className={`${box} font-normal`} value={before} maxLength={1200} onChange={(event) => setBefore(event.target.value)} /></label>
        <label className="flex min-h-40 flex-col font-semibold">After<textarea className={`${box} font-normal`} value={after} maxLength={1200} onChange={(event) => setAfter(event.target.value)} /></label>
      </div>
      <p className="overflow-auto bg-[var(--sheet)] p-5 text-[clamp(1.1rem,1.9vw,1.75rem)] leading-[1.55]" aria-live="polite">
        {changes.map((change, i) => change.kind === "same" ? <span key={i}>{change.text}</span> : change.kind === "gone" ? <del key={i} className="opacity-55 decoration-2">{change.text}</del> : <Fragment key={i}><ins className="bg-[var(--accent)] box-decoration-clone px-1 text-[var(--on-accent)] no-underline">{change.text.trimEnd()}</ins> </Fragment>)}
      </p>
    </div>
  );
}

export function LimiterDemo() {
  const [size, setSize] = useState(8);
  const [rate, setRate] = useState(2);
  const bucket = useRef<Bucket>({ size: 8, perSecond: 2, tokens: 8, at: 0 });
  const log = useRef<{ at: number; ok: boolean }[]>([]);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [said, setSaid] = useState("Press the button faster than the bucket fills.");
  const hold = useRef(0);

  useEffect(() => {
    bucket.current = { ...bucket.current, size, perSecond: rate, tokens: Math.min(size, level(bucket.current, performance.now())), at: performance.now() };
  }, [size, rate]);

  useEffect(() => {
    const node = canvas.current!;
    const pen = node.getContext("2d")!;
    let frame = 0;
    const draw = () => {
      frame = requestAnimationFrame(draw);
      const now = performance.now();
      const ratio = Math.min(2, devicePixelRatio);
      const [w, h] = [node.clientWidth, node.clientHeight];
      if (node.width !== w * ratio || node.height !== h * ratio) {
        node.width = w * ratio;
        node.height = h * ratio;
      }
      const style = getComputedStyle(node);
      const [ink, accent] = [style.getPropertyValue("--ink"), style.getPropertyValue("--accent")];
      pen.setTransform(ratio, 0, 0, ratio, 0, 0);
      pen.clearRect(0, 0, w, h);
      const full = level(bucket.current, now);
      const wide = Math.min(w * 0.3, 190);
      const unit = (h - 10) / bucket.current.size;
      for (let i = 0; i < bucket.current.size; i++) {
        const fill = Math.min(1, Math.max(0, full - i));
        const y = h - (i + 1) * unit;
        pen.globalAlpha = 0.14;
        pen.fillStyle = ink;
        pen.fillRect(0, y, wide, unit - 4);
        pen.globalAlpha = 1;
        pen.fillStyle = accent;
        pen.fillRect(0, y + (unit - 4) * (1 - fill), wide, (unit - 4) * fill);
      }
      const left = wide + 36;
      const middle = h * 0.42;
      pen.fillStyle = ink;
      pen.fillRect(left, middle, w - left, 2);
      log.current = log.current.filter((item) => now - item.at < 9000);
      for (const item of log.current) {
        const x = w - 12 - ((now - item.at) / 9000) * (w - left);
        const fall = Math.min(1, (now - item.at) / 300);
        pen.fillStyle = item.ok ? accent : ink;
        pen.beginPath();
        if (item.ok) pen.arc(x, middle - fall * h * 0.24, 9, 0, 7);
        else pen.rect(x - 7, middle + fall * h * 0.24 - 7, 14, 14);
        pen.fill();
      }
      pen.fillStyle = ink;
      pen.font = "600 15px sans-serif";
      pen.fillText("Answered", left, middle - h * 0.24 + 5);
      pen.fillText("Refused", left, middle + h * 0.24 + 5);
    };
    draw();
    return () => {
      cancelAnimationFrame(frame);
      window.clearInterval(hold.current);
    };
  }, []);

  const send = () => {
    const now = performance.now();
    const result = take(bucket.current, now);
    bucket.current = result.bucket;
    log.current.push({ at: now, ok: result.allowed });
    setSaid(result.allowed ? `Answered. ${Math.floor(result.bucket.tokens)} left in the bucket.` : `Refused. Try again in ${result.waitMs} ms.`);
  };
  const stop = () => window.clearInterval(hold.current);

  return (
    <div className="flex h-full flex-col gap-5">
      <canvas ref={canvas} role="img" aria-label="A bucket of tokens on the left and a line of requests on the right" className="min-h-0 w-full flex-1" />
      <p aria-live="polite" className="text-xl font-semibold">{said}</p>
      <div className="flex flex-wrap items-end gap-x-8 gap-y-4">
        <button
          type="button"
          className={`${button} h-14 px-7 text-base select-none`}
          onPointerDown={() => { send(); stop(); hold.current = window.setInterval(send, 160); }}
          onPointerUp={stop}
          onPointerLeave={stop}
          onPointerCancel={stop}
          onKeyDown={(event) => (event.key === "Enter" || event.key === " ") && send()}
        >
          Send requests (hold)
        </button>
        <label className="text-sm font-semibold">Bucket holds {size}<input type="range" min={2} max={20} value={size} onChange={(event) => setSize(Number(event.target.value))} className="block h-9 w-40 accent-[var(--accent)]" /></label>
        <label className="text-sm font-semibold">Refills {rate} a second<input type="range" min={0.5} max={8} step={0.5} value={rate} onChange={(event) => setRate(Number(event.target.value))} className="block h-9 w-40 accent-[var(--accent)]" /></label>
      </div>
    </div>
  );
}
