import { useCallback, useEffect, useRef } from "react";
import { cn } from "@/lib/cn";
import { useInView } from "@/hooks/useInView";
import { useReducedMotion } from "@/hooks/useReducedMotion";

export type ScrambleTextProps = {
  text: string;
  className?: string;
  /** Higher = each character churns longer before locking in. */
  speed?: number;
  chars?: string;
  trigger?: "view" | "hover" | "mount";
  scrambleClassName?: string;
};

const DEFAULT_CHARS = "!<>-_\\/[]{}=+*^?#$%&@";

type Slot = { to: string; start: number; end: number; char: string };

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

/**
 * Hacker-style decode. Writes straight to the DOM node inside one RAF loop
 * instead of re-rendering React 60x a second, and stops the frame the last
 * character resolves.
 */
export function ScrambleText({
  text,
  className,
  speed = 2,
  chars = DEFAULT_CHARS,
  trigger = "view",
  scrambleClassName = "text-[var(--primary)]",
}: ScrambleTextProps) {
  const reduced = useReducedMotion();
  const { ref: viewRef, inView } = useInView<HTMLSpanElement>({
    once: true,
    threshold: 0.4,
  });
  const nodeRef = useRef<HTMLSpanElement | null>(null);
  const rafRef = useRef(0);

  const setRefs = useCallback(
    (node: HTMLSpanElement | null) => {
      nodeRef.current = node;
      viewRef.current = node;
    },
    [viewRef],
  );

  const run = useCallback(() => {
    const node = nodeRef.current;
    if (!node || reduced) return;

    cancelAnimationFrame(rafRef.current);

    const pool = chars || DEFAULT_CHARS;
    const pick = () => pool[Math.floor(Math.random() * pool.length)] ?? "#";

    const slots: Slot[] = text.split("").map((to, i) => {
      const start = i * speed + Math.floor(Math.random() * 8 * speed);
      return {
        to,
        start,
        end: start + Math.floor(Math.random() * 10 * speed) + 4,
        char: pick(),
      };
    });

    let frame = 0;

    const tick = () => {
      let html = "";
      let done = 0;

      for (const slot of slots) {
        if (frame >= slot.end) {
          done += 1;
          html += escapeHtml(slot.to);
        } else if (frame >= slot.start && slot.to !== " ") {
          if (frame % 3 === 0) slot.char = pick();
          html += `<span class="${scrambleClassName}">${escapeHtml(slot.char)}</span>`;
        } else {
          html += slot.to === " " ? " " : "&nbsp;";
        }
      }

      node.innerHTML = html;
      frame += 1;

      if (done < slots.length) {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        node.textContent = text;
      }
    };

    tick();
  }, [text, speed, chars, scrambleClassName, reduced]);

  useEffect(() => {
    if (reduced) return;
    if (trigger === "mount" || (trigger === "view" && inView)) run();
  }, [trigger, inView, run, reduced]);

  useEffect(() => () => cancelAnimationFrame(rafRef.current), []);

  return (
    <span
      className={cn("inline-block font-mono", className)}
      aria-label={text}
      onMouseEnter={trigger === "hover" ? run : undefined}
    >
      <span ref={setRefs} aria-hidden>
        {text}
      </span>
    </span>
  );
}
