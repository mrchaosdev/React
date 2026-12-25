import { useEffect, useRef, type ReactNode } from "react";

/** One sweep from top to bottom, in ms. */
const SWEEP = 4500;

function findScroller(root: HTMLElement) {
  return [...root.querySelectorAll<HTMLElement>("*")].find(
    (node) =>
      node.scrollHeight > node.clientHeight + 4 &&
      /auto|scroll/.test(getComputedStyle(node).overflowY),
  );
}

/**
 * For gallery thumbnails of scroll effects: nobody can scroll a thumbnail, so
 * the first scrollable box inside sweeps up and down while it is on screen.
 * With reduced motion it rests part way down instead.
 */
export function AutoScroll({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let frame = 0;
    let elapsed = SWEEP * 0.3;
    let last = 0;

    const step = (now: number) => {
      frame = requestAnimationFrame(step);
      if (last) elapsed += Math.min(now - last, 50);
      last = now;
      const target = findScroller(root);
      if (!target) return;
      const phase = (elapsed % (SWEEP * 2)) / SWEEP;
      const linear = phase > 1 ? 2 - phase : phase;
      const eased = linear * linear * (3 - 2 * linear);
      target.scrollTop = eased * (target.scrollHeight - target.clientHeight);
      if (reduced) cancelAnimationFrame(frame);
    };

    const observer = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame);
      last = 0;
      if (entry.isIntersecting) frame = requestAnimationFrame(step);
    });
    observer.observe(root);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div ref={ref} className="h-[300px] max-h-full w-full">
      {children}
    </div>
  );
}
