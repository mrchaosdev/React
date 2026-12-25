import { useEffect, useRef, useState } from "react";

export type ChaosSphereTone = "positive" | "negative" | "neutral";

export type ChaosSphereProps = {
  /** Beats per minute for the double-beat pulse. */
  bpm?: number;
  /** Pulse depth as a fraction of the sphere radius. */
  amplitude?: number;
  /** Selects the token-driven colour ramp. */
  tone?: ChaosSphereTone;
  /** Change this value to launch one travelling ripple. */
  impulse?: number;
  /** Raises the resting brightness while work is in flight. */
  busy?: boolean;
  /** Number of dots in the Fibonacci lattice. */
  points?: number;
  /** Canvas height in CSS pixels. */
  height?: number;
  /** Drag to rotate and move the pointer vertically to tilt. */
  interactive?: boolean;
  /** Cycle the whole surface through the active colour ramp. */
  led?: boolean;
  /** Gives the otherwise decorative canvas an accessible image label. */
  ariaLabel?: string;
  className?: string;
};

type RgbChannels = [number, number, number];
type LatticePoint = { x: number; y: number; z: number; delay: number };
type PointerState = {
  spin: number;
  velocity: number;
  tilt: number;
  targetTilt: number;
  dragging: boolean;
  lastX: number;
};

const WAVE_TRAVEL = 0.26;
const BASE_TILT = -0.38;
const DRIFT_PER_SECOND = 0.19;
const RIPPLE_SECONDS = 1.1;
const DRAG_FRICTION = 0.94;

/**
 * A pulsing dot-matrix sphere projected on Canvas 2D. The points use a
 * Fibonacci lattice for even density, so this gets a convincing 3D surface
 * without shipping a WebGL runtime.
 */
export function ChaosSphere({
  bpm = 64,
  amplitude = 0.06,
  tone = "neutral",
  impulse = 0,
  busy = false,
  points = 950,
  height = 320,
  interactive = true,
  led = true,
  ariaLabel,
  className,
}: ChaosSphereProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const impulseRef = useRef({ seen: impulse, firedAt: -Infinity });
  const pointerRef = useRef<PointerState>({
    spin: 0,
    velocity: 0,
    tilt: 0,
    targetTilt: 0,
    dragging: false,
    lastX: 0,
  });
  const live = useRef({ bpm, amplitude, tone, busy });
  const [themeTick, setThemeTick] = useState(0);

  useEffect(() => {
    live.current = { bpm, amplitude, tone, busy };
  }, [bpm, amplitude, tone, busy]);

  useEffect(() => {
    if (impulse !== impulseRef.current.seen) {
      impulseRef.current = { seen: impulse, firedAt: performance.now() };
    }
  }, [impulse]);

  // Re-resolve the CSS tokens whenever either the light/dark mode or a colour
  // preset changes. Token reads stay out of the animation loop.
  useEffect(() => {
    const root = document.documentElement;
    const observer = new MutationObserver(() => setThemeTick((tick) => tick + 1));
    observer.observe(root, {
      attributes: true,
      attributeFilter: ["class", "data-preset"],
    });
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;

    const host = canvas.parentElement ?? canvas;
    const isLight = document.documentElement.classList.contains("light");
    const palette = {
      positive: resolveTokenChannels(host, "--secondary"),
      negative: resolveTokenChannels(host, "--accent"),
      neutral: resolveTokenChannels(host, "--primary"),
      muted: resolveTokenChannels(host, "--muted"),
      accent: resolveTokenChannels(host, "--primary"),
      highlight: resolveTokenChannels(host, "--accent"),
      ink: resolveTokenChannels(host, "--foreground"),
      secondary: resolveTokenChannels(host, "--secondary"),
    };
    const lightAccent = mixChannels(palette.accent, palette.ink, 0.34);
    const lightSecondary = mixChannels(palette.secondary, palette.ink, 0.28);
    const ledRamps: Record<ChaosSphereTone, RgbChannels[]> = isLight
      ? {
          neutral: [palette.ink, lightAccent, lightSecondary],
          positive: [palette.positive, lightSecondary, palette.ink],
          negative: [palette.negative, lightAccent, palette.ink],
        }
      : {
          neutral: [palette.accent, palette.secondary, palette.highlight],
          positive: [palette.accent, palette.positive, palette.highlight],
          negative: [palette.negative, palette.accent, palette.highlight],
        };

    const pointCount = window.innerWidth < 640 ? Math.min(points, 650) : points;
    const lattice = buildLattice(Math.max(1, Math.round(pointCount)));
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let reduced = motionQuery.matches;
    let width = 0;
    let viewHeight = 0;
    let frame = 0;
    let inView = true;
    let pageVisible = !document.hidden;
    let previousTime = performance.now();
    const startedAt = previousTime;

    const resize = () => {
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      width = canvas.clientWidth;
      viewHeight = canvas.clientHeight;
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(viewHeight * ratio);
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
    };

    const render = (now: number) => {
      const elapsed = (now - startedAt) / 1000;
      const delta = Math.min(0.05, Math.max(0, (now - previousTime) / 1000));
      previousTime = now;
      const current = live.current;
      const cycleMs = (60 / Math.max(current.bpm, 1)) * 1000;
      const cyclePhase = reduced ? 0.5 : (elapsed * 1000) / cycleMs;
      const pointer = pointerRef.current;

      if (!reduced && !pointer.dragging) {
        pointer.spin += DRIFT_PER_SECOND * delta + pointer.velocity * delta * 60;
        pointer.velocity *= Math.pow(DRAG_FRICTION, delta * 60);
      }
      pointer.tilt += (pointer.targetTilt - pointer.tilt) * Math.min(1, delta * 5);

      const spin = reduced ? 0.6 : pointer.spin;
      const tilt = BASE_TILT + pointer.tilt;
      const radius = Math.min(width, viewHeight) * 0.4;
      const centerX = width / 2;
      const centerY = viewHeight / 2;
      const rippleAge = (now - impulseRef.current.firedAt) / 1000 / RIPPLE_SECONDS;
      const rippleActive = !reduced && rippleAge >= 0 && rippleAge <= 1;
      const toneChannels = palette[current.tone];
      const restingLift = current.busy && !reduced ? 0.18 : 0;
      const cosSpin = Math.cos(spin);
      const sinSpin = Math.sin(spin);
      const cosTilt = Math.cos(tilt);
      const sinTilt = Math.sin(tilt);

      context.clearRect(0, 0, width, viewHeight);

      for (const point of lattice) {
        const localPhase = wrap(cyclePhase - point.delay * WAVE_TRAVEL);
        const beat = reduced ? 0 : heartbeat(localPhase);
        const ripple = rippleActive ? band(rippleAge - point.delay) : 0;
        const swell = 1 + current.amplitude * beat + 0.05 * ripple;
        const spunX = point.x * cosSpin + point.z * sinSpin;
        const spunZ = -point.x * sinSpin + point.z * cosSpin;
        const tiltedY = point.y * cosTilt - spunZ * sinTilt;
        const tiltedZ = point.y * sinTilt + spunZ * cosTilt;
        const depth = Math.pow((tiltedZ + 1) / 2, isLight ? 1.4 : 1.6);
        const energy = beat + ripple + restingLift;
        const lightTone = current.tone === "neutral" ? palette.ink : toneChannels;
        const surface = led
          ? ledColour(ledRamps[current.tone], localPhase)
          : isLight
            ? lightTone
            : toneChannels;
        const channels = mixChannels(
          palette.muted,
          ripple > 0.15 ? palette.accent : surface,
          (isLight ? 0.38 : 0.2) + depth * (isLight ? 0.5 : 0.55) + energy * 0.25,
        );
        const alpha = Math.min(
          1,
          ((isLight ? 0.34 : 0.08) + depth * (isLight ? 0.66 : 0.92)) *
            ((isLight ? 0.94 : 0.7) + energy * 0.3),
        );
        const size = ((isLight ? 1.1 : 0.75) + depth * (isLight ? 2.25 : 2.05)) *
          (1 + energy * 0.4);

        context.fillStyle = `rgba(${channels[0]}, ${channels[1]}, ${channels[2]}, ${alpha.toFixed(3)})`;
        context.beginPath();
        context.arc(
          centerX + spunX * radius * swell,
          centerY - tiltedY * radius * swell,
          size,
          0,
          Math.PI * 2,
        );
        context.fill();
      }

      drawRing(
        context,
        centerX,
        centerY,
        radius,
        current.amplitude,
        cyclePhase,
        isLight ? palette.ink : palette.accent,
        reduced,
        rippleActive ? rippleAge : null,
        isLight,
      );

      if (!reduced && inView && pageVisible) frame = requestAnimationFrame(render);
    };

    const start = () => {
      cancelAnimationFrame(frame);
      previousTime = performance.now();
      if (reduced) render(previousTime);
      else if (inView && pageVisible) frame = requestAnimationFrame(render);
    };

    resize();
    start();

    const resizeObserver = new ResizeObserver(() => {
      resize();
      render(performance.now());
    });
    resizeObserver.observe(canvas);

    const intersectionObserver = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      if (inView) start();
      else cancelAnimationFrame(frame);
    });
    intersectionObserver.observe(canvas);

    const onVisibilityChange = () => {
      pageVisible = !document.hidden;
      if (pageVisible) start();
      else cancelAnimationFrame(frame);
    };
    const onMotionChange = (event: MediaQueryListEvent) => {
      reduced = event.matches;
      start();
    };
    document.addEventListener("visibilitychange", onVisibilityChange);
    motionQuery.addEventListener("change", onMotionChange);

    const detachPointer = interactive && !reduced
      ? attachPointer(canvas, pointerRef)
      : undefined;

    return () => {
      cancelAnimationFrame(frame);
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      document.removeEventListener("visibilitychange", onVisibilityChange);
      motionQuery.removeEventListener("change", onMotionChange);
      detachPointer?.();
    };
  }, [points, interactive, led, themeTick]);

  return (
    <div
      aria-hidden={ariaLabel ? undefined : true}
      aria-label={ariaLabel}
      role={ariaLabel ? "img" : undefined}
      className={`relative w-full ${className ?? ""}`}
      style={{ height }}
    >
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className={`block size-full ${interactive ? "cursor-grab touch-none active:cursor-grabbing" : ""}`}
      />
    </div>
  );
}

function attachPointer(
  canvas: HTMLCanvasElement,
  ref: { current: PointerState },
) {
  const onDown = (event: PointerEvent) => {
    ref.current.dragging = true;
    ref.current.lastX = event.clientX;
    ref.current.velocity = 0;
    canvas.setPointerCapture(event.pointerId);
  };
  const onMove = (event: PointerEvent) => {
    const box = canvas.getBoundingClientRect();
    ref.current.targetTilt = ((event.clientY - box.top) / Math.max(box.height, 1) - 0.5) * 0.5;
    if (!ref.current.dragging) return;
    const delta = (event.clientX - ref.current.lastX) / 140;
    ref.current.spin += delta;
    ref.current.velocity = delta;
    ref.current.lastX = event.clientX;
  };
  const onUp = (event: PointerEvent) => {
    ref.current.dragging = false;
    if (canvas.hasPointerCapture(event.pointerId)) canvas.releasePointerCapture(event.pointerId);
  };
  const onLeave = () => {
    ref.current.targetTilt = 0;
  };

  canvas.addEventListener("pointerdown", onDown);
  canvas.addEventListener("pointermove", onMove);
  canvas.addEventListener("pointerup", onUp);
  canvas.addEventListener("pointercancel", onUp);
  canvas.addEventListener("pointerleave", onLeave);

  return () => {
    canvas.removeEventListener("pointerdown", onDown);
    canvas.removeEventListener("pointermove", onMove);
    canvas.removeEventListener("pointerup", onUp);
    canvas.removeEventListener("pointercancel", onUp);
    canvas.removeEventListener("pointerleave", onLeave);
  };
}

/** Fibonacci sphere: even density with no clustering at the poles. */
function buildLattice(count: number): LatticePoint[] {
  const goldenAngle = Math.PI * (3 - Math.sqrt(5));
  const pacemaker = normalize([0.35, 0.62, 0.7]);
  return Array.from({ length: count }, (_, index) => {
    const y = 1 - (index / Math.max(count - 1, 1)) * 2;
    const ringRadius = Math.sqrt(Math.max(1 - y * y, 0));
    const theta = goldenAngle * index;
    const x = Math.cos(theta) * ringRadius;
    const z = Math.sin(theta) * ringRadius;
    const dot = x * pacemaker[0] + y * pacemaker[1] + z * pacemaker[2];
    return { x, y, z, delay: (1 - dot) / 2 };
  });
}

/** One cardiac cycle: a strong systolic spike and a smaller second beat. */
function heartbeat(phase: number) {
  return spike(phase, 0, 0.045) + 0.52 * spike(phase, 0.17, 0.058);
}

function spike(phase: number, center: number, width: number) {
  const distance = (phase - center) / width;
  return distance < 0 ? 0 : distance * Math.exp(1 - distance);
}

function ledColour(ramp: RgbChannels[], phase: number): RgbChannels {
  const scaled = wrap(phase) * ramp.length;
  const from = Math.floor(scaled) % ramp.length;
  return mixChannels(ramp[from], ramp[(from + 1) % ramp.length], scaled - Math.floor(scaled));
}

function drawRing(
  context: CanvasRenderingContext2D,
  centerX: number,
  centerY: number,
  radius: number,
  amplitude: number,
  cyclePhase: number,
  accent: RgbChannels,
  reduced: boolean,
  rippleAge: number | null,
  isLight: boolean,
) {
  const beat = reduced ? 0 : heartbeat(wrap(cyclePhase));
  const ringRadius = radius * (1 + amplitude * beat) * 1.08;
  const rippleGlow = rippleAge === null ? 0 : Math.sin(Math.PI * rippleAge) * 0.35;
  const alpha = (isLight ? 0.3 : 0.1) + beat * 0.22 + rippleGlow;
  context.strokeStyle = `rgba(${accent[0]}, ${accent[1]}, ${accent[2]}, ${alpha.toFixed(3)})`;
  context.lineWidth = isLight ? 1.25 : 1;
  context.beginPath();
  context.arc(centerX, centerY, ringRadius, 0, Math.PI * 2);
  context.stroke();
}

function band(offset: number) {
  if (offset < 0 || offset > 0.35) return 0;
  return Math.sin((offset / 0.35) * Math.PI);
}

function mixChannels(from: RgbChannels, to: RgbChannels, ratio: number): RgbChannels {
  const amount = Math.min(1, Math.max(0, ratio));
  return [
    Math.round(from[0] + (to[0] - from[0]) * amount),
    Math.round(from[1] + (to[1] - from[1]) * amount),
    Math.round(from[2] + (to[2] - from[2]) * amount),
  ];
}

function normalize(vector: [number, number, number]): [number, number, number] {
  const length = Math.hypot(...vector) || 1;
  return [vector[0] / length, vector[1] / length, vector[2] / length];
}

function wrap(value: number) {
  return value - Math.floor(value);
}

function resolveTokenChannels(host: HTMLElement, token: string): RgbChannels {
  const probe = document.createElement("span");
  probe.style.display = "none";
  probe.style.color = `var(${token})`;
  host.appendChild(probe);
  const value = getComputedStyle(probe).color;
  probe.remove();
  return toRgbChannels(value);
}

function toRgbChannels(value: string): RgbChannels {
  const srgb = /^color\(srgb\s+([\d.]+)\s+([\d.]+)\s+([\d.]+)/.exec(value.trim());
  if (srgb) {
    return [
      Math.round(Number(srgb[1]) * 255),
      Math.round(Number(srgb[2]) * 255),
      Math.round(Number(srgb[3]) * 255),
    ];
  }
  const rgb = /^rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)/.exec(value.trim());
  if (!rgb) return [255, 255, 255];
  return [Number(rgb[1]), Number(rgb[2]), Number(rgb[3])];
}
