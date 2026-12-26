import { useCallback, useEffect, useRef, useState, type RefObject } from "react";

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));
const quiet = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Runs the strip. It is a real sideways scroller, so swiping, the scrollbar,
 * the Tab key and screen readers work on their own. This adds the mouse wheel,
 * an upward swipe and the usual paging keys, and moves whatever is drawn in it:
 *
 * - `data-depth="0.3"` drifts inside its panel
 * - `data-mark="start|end|gap|dog"` tell the rider where to go
 */
export function useStrip(scroller: RefObject<HTMLDivElement | null>, rider: RefObject<HTMLDivElement | null>, stops: string[]) {
  const [active, setActive] = useState(stops[0]);
  const target = useRef<number | null>(null);
  const kick = useRef<() => void>(() => {});
  const key = stops.join();

  useEffect(() => {
    const box = scroller.current;
    if (!box) return;
    let frame = 0;
    let at = 0;
    let unit = 1;
    let marks: Record<string, { left: number; width: number }> = {};
    let drift: { el: HTMLElement | SVGElement; depth: number; from: number }[] = [];
    let places: { id: string; left: number }[] = [];
    const dog = box.querySelector<HTMLElement>("[data-dog]");
    const bar = box.parentElement?.querySelector<HTMLElement>("[data-progress]");

    const paint = () => {
      const x = box.scrollLeft;
      const view = box.clientWidth;
      if (!quiet()) {
        for (const item of drift) {
          if (item.from > x + view * 1.5 || item.from < x - view * 3) continue;
          const px = (x + view / 2 - item.from) * item.depth;
          item.el.style.transform = `translateX(${item.el instanceof SVGElement ? (px / unit) * 10 : px}px)`;
        }
      }
      const { start, end, gap, dog: yard } = marks;
      if (start && end && rider.current) {
        const ride = clamp(x + view * (view < unit * 80 ? 0.5 : 0.4), start.left, end.left);
        let lift = Math.abs(Math.sin(ride / (unit * 3))) * unit * 0.4;
        let tilt = 0;
        if (gap) {
          const leap = (ride - gap.left + unit * 8) / (gap.width + unit * 16);
          if (leap > 0 && leap < 1) {
            lift = Math.sin(leap * Math.PI) * unit * 26;
            tilt = -16 + leap * 32;
          }
        }
        rider.current.style.transform = `translate(${ride}px, ${-lift}px) rotate(${tilt}deg)`;
        if (dog && yard) {
          // On a phone there is no room behind the moped, so the dog barks from above it.
          const phone = view < unit * 80;
          const run = phone ? yard.width * 0.3 : clamp(ride - yard.left - unit * 34, -unit * 16, yard.width * 0.4);
          const step = Math.sin((phone ? ride : run) / (unit * 4));
          dog.style.transform = `translate(${run}px, ${-Math.abs(step) * unit * 4 - (phone ? unit * 22 : 0)}px) rotate(${step * 5}deg)`;
        }
      }
      if (bar) bar.style.transform = `scaleX(${x / Math.max(1, box.scrollWidth - view)})`;
      const here = places.filter((place) => place.left <= x + view * 0.5).at(-1);
      if (here) setActive(here.id);
    };

    const measure = () => {
      const base = box.getBoundingClientRect().left - box.scrollLeft;
      const spot = (el: Element) => {
        const rect = el.getBoundingClientRect();
        return { left: rect.left - base, width: rect.width };
      };
      unit = window.innerHeight / 100;
      marks = Object.fromEntries([...box.querySelectorAll<HTMLElement>("[data-mark]")].map((el) => [el.dataset.mark!, spot(el)]));
      drift = [...box.querySelectorAll<HTMLElement | SVGElement>("[data-depth]")].map((el) => {
        const panel = spot(el.closest("[data-panel]") ?? el);
        return { el, depth: Number(el.dataset.depth), from: panel.left + panel.width / 2 };
      });
      places = key.split(",").flatMap((id) => {
        const el = document.getElementById(id);
        return el ? [{ id, left: spot(el).left }] : [];
      });
      paint();
    };

    const step = () => {
      frame = 0;
      if (target.current === null) return;
      const gap = target.current - at;
      if (Math.abs(gap) < 0.6 || quiet()) {
        box.scrollLeft = target.current;
        target.current = null;
        return;
      }
      at += gap * 0.13;
      box.scrollLeft = at;
      frame = requestAnimationFrame(step);
    };
    const go = (to: number) => {
      if (target.current === null) at = box.scrollLeft;
      target.current = clamp(to, 0, box.scrollWidth - box.clientWidth);
      if (!frame) frame = requestAnimationFrame(step);
    };
    kick.current = () => go(target.current ?? box.scrollLeft);
    const by = (amount: number) => go((target.current ?? box.scrollLeft) + amount);

    const onWheel = (event: WheelEvent) => {
      if (event.ctrlKey || Math.abs(event.deltaX) > Math.abs(event.deltaY)) {
        target.current = null;
        return;
      }
      event.preventDefault();
      by(event.deltaY * (event.deltaMode === 1 ? 30 : 1));
    };

    const onKey = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return;
      const on = event.target as HTMLElement;
      if (on.closest("input, textarea, select, [role=dialog]")) return;
      if (event.key === " " && on.closest("button, a")) return;
      const page = box.clientWidth * 0.8;
      const jumps: Record<string, number> = {
        ArrowDown: 160, ArrowRight: 160, ArrowUp: -160, ArrowLeft: -160,
        PageDown: page, PageUp: -page, " ": event.shiftKey ? -page : page, Home: -1e6, End: 1e6,
      };
      if (!(event.key in jumps)) return;
      event.preventDefault();
      by(jumps[event.key]);
    };

    // Sideways swipes are the browser's. Up and down ones are turned here.
    let last: { y: number; time: number; speed: number } | null = null;
    const onDown = (event: PointerEvent) => {
      target.current = null;
      last = event.pointerType === "touch" ? { y: event.clientY, time: event.timeStamp, speed: 0 } : null;
    };
    const onMove = (event: PointerEvent) => {
      if (!last || (event.target as HTMLElement).closest("input")) return;
      const moved = last.y - event.clientY;
      const time = Math.max(1, event.timeStamp - last.time);
      box.scrollLeft += moved * 1.3;
      last = { y: event.clientY, time: event.timeStamp, speed: moved / time };
    };
    const onUp = () => {
      if (last && Math.abs(last.speed) > 0.15) go(box.scrollLeft + last.speed * 420);
      last = null;
    };
    const onCancel = () => { last = null; };

    const seen = new IntersectionObserver(
      (entries) => entries.forEach((entry) => entry.isIntersecting && entry.target.setAttribute("data-in", "")),
      { root: box, rootMargin: "0px -12% 0px 0px" },
    );
    box.querySelectorAll("[data-pop]").forEach((el) => seen.observe(el));

    const size = new ResizeObserver(measure);
    size.observe(box);
    if (box.firstElementChild) size.observe(box.firstElementChild);
    measure();
    box.addEventListener("scroll", paint, { passive: true });
    box.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("keydown", onKey);
    box.addEventListener("pointerdown", onDown);
    box.addEventListener("pointermove", onMove);
    box.addEventListener("pointerup", onUp);
    box.addEventListener("pointercancel", onCancel);
    return () => {
      cancelAnimationFrame(frame);
      seen.disconnect();
      size.disconnect();
      box.removeEventListener("scroll", paint);
      box.removeEventListener("wheel", onWheel);
      window.removeEventListener("keydown", onKey);
      box.removeEventListener("pointerdown", onDown);
      box.removeEventListener("pointermove", onMove);
      box.removeEventListener("pointerup", onUp);
      box.removeEventListener("pointercancel", onCancel);
    };
  }, [scroller, rider, key]);

  const goTo = useCallback((id: string) => {
    const box = scroller.current;
    const el = document.getElementById(id);
    if (!box || !el) return;
    const left = el.getBoundingClientRect().left - box.getBoundingClientRect().left + box.scrollLeft;
    const room = Math.max(0, box.clientWidth - el.offsetWidth) / 2;
    target.current = null;
    kick.current();
    target.current = clamp(left - Math.min(room, box.clientWidth * 0.12), 0, box.scrollWidth - box.clientWidth);
    el.focus({ preventScroll: true });
  }, [scroller]);

  return { active, goTo };
}
