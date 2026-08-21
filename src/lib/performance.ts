/** Device pixel ratio cap — never render 3x on a heavy canvas. Blueprint §61. */
export function capDpr(max = 2) {
  if (typeof window === "undefined") return 1;
  return Math.min(window.devicePixelRatio || 1, max);
}

export function isTouchDevice() {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(pointer: coarse)").matches;
}

export function prefersReducedMotion() {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/**
 * RAF loop that pauses when the tab is hidden and when `active` is false.
 * Returns a disposer — always call it in the effect cleanup.
 */
export function createRafLoop(
  frame: (dt: number, t: number) => void,
  options: { active?: () => boolean } = {},
) {
  let id = 0;
  let last = performance.now();
  let running = true;

  const tick = (now: number) => {
    id = requestAnimationFrame(tick);
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    if (document.hidden) return;
    if (options.active && !options.active()) return;
    frame(dt, now / 1000);
  };

  id = requestAnimationFrame(tick);

  const onVisibility = () => {
    last = performance.now();
  };
  document.addEventListener("visibilitychange", onVisibility);

  return () => {
    if (!running) return;
    running = false;
    cancelAnimationFrame(id);
    document.removeEventListener("visibilitychange", onVisibility);
  };
}

/** Scales particle counts down on small / touch screens. */
export function scaleCount(count: number) {
  if (typeof window === "undefined") return count;
  if (window.innerWidth < 640) return Math.round(count * 0.4);
  if (window.innerWidth < 1024) return Math.round(count * 0.7);
  return count;
}
