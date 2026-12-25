import { useEffect, useMemo, useRef, type KeyboardEvent, type PointerEvent } from "react";
import { clock, random, shape } from "./library";
import type { Player } from "./usePlayer";

const BARS = 84;

/** Draws the arrangement of the song, then fills it as it plays. Drag anywhere to jump. */
export function Scrubber({ player }: { player: Player }) {
  const { track, engine } = player;
  const canvas = useRef<HTMLCanvasElement>(null);
  const slider = useRef<HTMLDivElement>(null);
  const now = useRef<HTMLSpanElement>(null);
  const left = useRef<HTMLSpanElement>(null);
  const drag = useRef<number | null>(null);

  const heights = useMemo(() => {
    const { bars, level } = shape(track);
    const next = random(track.seed + 40);
    return Array.from({ length: BARS }, (_, i) => level[Math.floor((i / BARS) * bars)] * (0.62 + next() * 0.38));
  }, [track]);

  useEffect(() => {
    const node = canvas.current!;
    const pen = node.getContext("2d")!;
    let frame = 0;
    let shown = heights.map(() => 0);
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const draw = () => {
      frame = requestAnimationFrame(draw);
      const ratio = Math.min(2, devicePixelRatio);
      const width = node.clientWidth * ratio;
      const height = node.clientHeight * ratio;
      if (node.width !== width || node.height !== height) {
        node.width = width;
        node.height = height;
      }
      const time = drag.current ?? engine.time;
      const at = time / track.seconds;
      const style = getComputedStyle(node);
      const step = width / BARS;
      shown = shown.map((value, i) => (calm ? heights[i] : value + (heights[i] - value) * 0.14));
      pen.clearRect(0, 0, width, height);
      for (let i = 0; i < BARS; i++) {
        const size = Math.max(3 * ratio, shown[i] * height);
        const done = Math.min(1, Math.max(0, at * BARS - i));
        pen.fillStyle = style.color;
        pen.globalAlpha = 0.26;
        pen.fillRect(i * step, (height - size) / 2, step * 0.62, size);
        if (done > 0) {
          pen.globalAlpha = 1;
          pen.fillRect(i * step, (height - size) / 2, step * 0.62 * done, size);
        }
      }
      now.current!.textContent = clock(time);
      left.current!.textContent = `-${clock(track.seconds - time)}`;
      slider.current!.setAttribute("aria-valuenow", String(Math.floor(time)));
      slider.current!.setAttribute("aria-valuetext", `${clock(time)} of ${clock(track.seconds)}`);
    };
    draw();
    return () => cancelAnimationFrame(frame);
  }, [engine, heights, track]);

  const at = (event: PointerEvent<HTMLDivElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    return Math.min(1, Math.max(0, (event.clientX - box.left) / box.width)) * track.seconds;
  };
  const keys = (event: KeyboardEvent) => {
    const jump = { ArrowLeft: -5, ArrowRight: 5, PageDown: -30, PageUp: 30, Home: -1e4, End: 1e4 }[event.key];
    if (jump === undefined) return;
    event.preventDefault();
    event.stopPropagation();
    player.seek(engine.time + jump);
  };

  return (
    <div>
      <div
        ref={slider}
        role="slider"
        tabIndex={0}
        aria-label="Position in the song"
        aria-valuemin={0}
        aria-valuemax={track.seconds}
        aria-valuenow={0}
        className="h-14 cursor-pointer touch-none rounded-sm outline-offset-4 focus-visible:outline-2"
        onKeyDown={keys}
        onPointerDown={(event) => {
          event.currentTarget.setPointerCapture(event.pointerId);
          drag.current = at(event);
        }}
        onPointerMove={(event) => {
          if (drag.current !== null) drag.current = at(event);
        }}
        onPointerUp={(event) => {
          if (drag.current === null) return;
          player.seek(at(event));
          drag.current = null;
        }}
        onPointerCancel={() => {
          drag.current = null;
        }}
      >
        <canvas ref={canvas} className="block size-full" />
      </div>
      <p className="mt-1.5 flex justify-between text-xs tabular-nums">
        <span ref={now}>0:00</span>
        <span ref={left} />
      </p>
    </div>
  );
}

/** Four bars that follow what is actually coming out of the speakers. */
export function Meter({ player, className }: { player: Player; className?: string }) {
  const node = useRef<HTMLSpanElement>(null);
  const { engine, playing } = player;
  useEffect(() => {
    const bars = [...node.current!.children] as HTMLElement[];
    if (!playing) {
      for (const bar of bars) bar.style.transform = "scaleY(.18)";
      return;
    }
    let frame = 0;
    const data = new Uint8Array(128);
    const draw = () => {
      frame = requestAnimationFrame(draw);
      engine.analyser?.getByteFrequencyData(data);
      for (const [i, bar] of bars.entries()) bar.style.transform = `scaleY(${Math.max(0.12, (data[[1, 4, 12, 40][i]] / 255) * [1, 1.05, 1.3, 1.7][i]).toFixed(3)})`;
    };
    draw();
    return () => cancelAnimationFrame(frame);
  }, [engine, playing]);
  return (
    <span ref={node} aria-hidden="true" className={className ?? "flex h-4 w-4 items-end gap-0.5"}>
      {[0, 1, 2, 3].map((i) => <i key={i} className="h-full max-h-full flex-1 origin-bottom bg-current" />)}
    </span>
  );
}
