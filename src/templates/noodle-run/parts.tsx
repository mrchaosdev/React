import type { CSSProperties, ReactNode } from "react";
import { cn } from "@/lib/cn";

export const INK = "#17122e";
/** One unit is a hundredth of the screen height, so the whole strip scales together. */
export const u = (value: number) => `calc(var(--u) * ${value})`;

export type Place = { left?: number; right?: number; top?: number; bottom?: number; width?: number };
export const place = ({ left, right, top, bottom, width }: Place): CSSProperties => ({
  position: "absolute",
  left: left === undefined ? undefined : u(left),
  right: right === undefined ? undefined : u(right),
  top: top === undefined ? undefined : u(top),
  bottom: bottom === undefined ? undefined : u(bottom),
  width: width === undefined ? undefined : u(width),
});

/** A frame of the comic. `art` is drawn in tenths of a unit: a 60 by 86 panel is 600 by 860. */
export function Panel({ id, w, h = 86, bg, art, photo, label, className, children }: {
  id?: string; w: number; h?: number; bg: string; art?: ReactNode; photo?: ReactNode; label?: string; className?: string; children?: ReactNode;
}) {
  return (
    <section
      id={id}
      tabIndex={id ? -1 : undefined}
      aria-label={label}
      data-panel=""
      className={cn("relative shrink-0 overflow-hidden outline-none", className)}
      style={{ width: u(w), height: u(h), background: bg, border: `${u(0.6)} solid ${INK}` }}
    >
      {photo}
      {art ? (
        <svg aria-hidden viewBox={`0 0 ${w * 10} ${h * 10}`} preserveAspectRatio="xMidYMid slice" className="absolute inset-0 size-full" stroke={INK} strokeWidth="5" strokeLinejoin="round" strokeLinecap="round">
          {art}
        </svg>
      ) : null}
      {children}
    </section>
  );
}

export function Column({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("flex shrink-0 flex-col", className)} style={{ gap: u(2) }}>{children}</div>;
}

export function Caption({ children, className, ...at }: Place & { children: ReactNode; className?: string }) {
  return (
    <p data-pop="" className={cn("nr-pop z-10 bg-white leading-snug font-semibold", className)} style={{ ...place(at), padding: `${u(1.1)} ${u(1.6)}`, border: `${u(0.45)} solid ${INK}` }}>
      {children}
    </p>
  );
}

type Tail = "down-left" | "down-right" | "up-left" | "up-right" | "thought-left" | "thought-right";

export function Balloon({ children, tail, late, className, ...at }: Place & { children: ReactNode; tail: Tail; late?: boolean; className?: string }) {
  const right = tail.endsWith("right");
  const up = tail.startsWith("up");
  const thought = tail.startsWith("thought");
  return (
    <div
      data-pop=""
      className={cn("nr-pop z-10 text-center leading-[1.2] font-semibold", className)}
      style={{
        ...place(at),
        padding: `${u(1.8)} ${u(2.4)}`,
        background: "#fff",
        border: `${u(0.45)} solid ${INK}`,
        borderRadius: `${u(5)} ${u(4)} ${u(5.5)} ${u(4.5)}`,
        transformOrigin: `${right ? 80 : 20}% ${up ? "-20%" : "120%"}`,
        transitionDelay: late ? ".35s" : undefined,
      }}
    >
      {children}
      <svg
        aria-hidden
        viewBox="-12 0 44 40"
        className="absolute"
        style={{
          width: u(4.4), height: u(4), overflow: "visible",
          [right ? "right" : "left"]: u(3.5),
          [up ? "bottom" : "top"]: `calc(100% - ${u(0.05)})`,
          transform: `scale(${right ? -1 : 1}, ${up ? -1 : 1})`,
        }}
      >
        {thought ? (
          <g fill="#fff" stroke={INK} strokeWidth="4.5">
            <circle cx="10" cy="14" r="8" />
            <circle cx="0" cy="32" r="5" />
          </g>
        ) : (
          <>
            <path d="M4 0C5 14 2 26-9 37C11 31 24 17 26 0" fill="#fff" stroke={INK} strokeWidth="4.5" strokeLinejoin="round" />
            <path d="M6.500-5H23.500V2H6.500Z" fill="#fff" />
          </>
        )}
      </svg>
    </div>
  );
}

/** A drawn noise. */
export function Sfx({ children, size, color, turn = 0, className, ...at }: Place & { children: string; size: number; color: string; turn?: number; className?: string }) {
  return (
    <span
      aria-hidden
      data-pop=""
      className={cn("nr-pop nr-big pointer-events-none whitespace-nowrap", className)}
      style={{ ...place(at), fontSize: u(size), color, rotate: `${turn}deg`, WebkitTextStroke: `${u(size * 0.12)} ${INK}` }}
    >
      {children}
    </span>
  );
}
