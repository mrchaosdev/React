import { useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import { motion, useMotionValue, useMotionValueEvent, useScroll, useTransform } from "motion/react";
import { cn } from "@/lib/cn";
import { useReducedMotion } from "@/hooks/useReducedMotion";

export type FilmFrame = { label: string; content: ReactNode };

export type FilmStripProps = {
  frames: FilmFrame[];
  /** Width of one frame, px. */
  frameWidth?: number;
  /** Seconds each frame stands for in the timecode. */
  seconds?: number;
  container?: RefObject<HTMLElement | null>;
  /** Drive the reel by hand (0–1) instead of by scroll. */
  progress?: number;
  className?: string;
};

const HOLES =
  "repeating-linear-gradient(90deg, transparent 0 8px, var(--background) 8px 18px, transparent 18px 26px)";

const timecode = (s: number) =>
  `00:${String(Math.floor(s)).padStart(2, "0")}:${String(Math.floor((s % 1) * 24)).padStart(2, "0")}`;

/** A reel of frames that runs past a fixed playhead as the page scrolls. */
export function FilmStrip({
  frames,
  frameWidth = 260,
  seconds = 4,
  container,
  progress,
  className,
}: FilmStripProps) {
  const ref = useRef<HTMLDivElement>(null);
  const codeRef = useRef<HTMLSpanElement>(null);
  const reduced = useReducedMotion();
  const gap = 8;
  // frames shrink on narrow screens, so the travel is measured rather than assumed
  const boxRef = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(frameWidth);
  const travel = (frames.length - 1) * (width + gap);
  const travelRef = useRef(travel);
  travelRef.current = travel;
  const { scrollYProgress } = useScroll({ target: ref, container, offset: ["start end", "end start"] });
  const manual = useMotionValue(progress ?? 0);
  useEffect(() => {
    if (progress !== undefined) manual.set(progress);
  }, [progress, manual]);
  const source = progress === undefined ? scrollYProgress : manual;
  const played = useTransform(source, progress === undefined ? [0.2, 0.8] : [0, 1], [0, 1], { clamp: true });
  const x = useTransform(played, (p) => -p * travelRef.current);
  const [active, setActive] = useState(() => Math.round((progress ?? 0) * (frames.length - 1)));

  useEffect(() => {
    const box = boxRef.current;
    if (!box) return;
    const observer = new ResizeObserver(() => {
      const next = Math.min(frameWidth, box.clientWidth * 0.78);
      travelRef.current = (frames.length - 1) * (next + gap);
      setWidth(next);
      x.set(-played.get() * travelRef.current);
    });
    observer.observe(box);
    return () => observer.disconnect();
  }, [frameWidth, frames.length, played, x]);

  useMotionValueEvent(played, "change", (p) => {
    setActive(Math.round(p * (frames.length - 1)));
    if (codeRef.current) codeRef.current.textContent = timecode(p * (frames.length - 1) * seconds);
  });

  return (
    <div ref={ref} className={cn("w-full", className)}>
      <div
        ref={boxRef}
        className={cn("relative bg-[var(--surface-3)] [container-type:inline-size]", reduced ? "overflow-x-auto" : "overflow-hidden")}
        tabIndex={reduced ? 0 : undefined}
        role={reduced ? "region" : undefined}
        aria-label={reduced ? "Film strip" : undefined}
      >
        <motion.ol
          className="flex w-max"
          style={{
            gap,
            x: reduced ? 0 : x,
            paddingInline: reduced ? gap : `calc(50cqw - ${width / 2}px)`,
          }}
        >
          {frames.map((frame) => (
            <li key={frame.label} className="shrink-0" style={{ width }}>
              <div aria-hidden className="h-5 py-1.5" style={{ backgroundImage: HOLES, backgroundClip: "content-box" }} />
              <div className="relative aspect-video overflow-hidden rounded-[4px] bg-[var(--surface)]">{frame.content}</div>
              <div aria-hidden className="h-5 py-1.5" style={{ backgroundImage: HOLES, backgroundClip: "content-box" }} />
              <span className="sr-only">{frame.label}</span>
            </li>
          ))}
        </motion.ol>
        {!reduced ? (
          <span aria-hidden className="pointer-events-none absolute inset-y-0 left-1/2 w-0.5 bg-[var(--primary)]" />
        ) : null}
      </div>
      {!reduced ? (
        <p className="mt-2 flex justify-between gap-4 px-3 text-xs text-[var(--muted)]">
          <span className="truncate">{frames[active]?.label}</span>
          <span ref={codeRef} className="font-mono tabular-nums">
            {timecode((progress ?? 0) * (frames.length - 1) * seconds)}
          </span>
        </p>
      ) : null}
    </div>
  );
}

export default FilmStrip;
