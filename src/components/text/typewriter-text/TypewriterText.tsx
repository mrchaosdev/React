import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/cn";
import { useReducedMotion } from "@/hooks/useReducedMotion";

export type TypewriterTextProps = {
  /** One string types once; several loop with delete-and-retype. */
  words: string | string[];
  className?: string;
  cursorClassName?: string;
  typeSpeed?: number;
  deleteSpeed?: number;
  holdTime?: number;
  loop?: boolean;
  showCursor?: boolean;
};

/**
 * Timeout-driven typewriter. One timer at a time, always cleared —
 * no runaway interval when the component unmounts mid-word.
 */
export function TypewriterText({
  words,
  className,
  cursorClassName,
  typeSpeed = 60,
  deleteSpeed = 30,
  holdTime = 1600,
  loop = true,
  showCursor = true,
}: TypewriterTextProps) {
  const list = Array.isArray(words) ? words : [words];
  const reduced = useReducedMotion();
  const [index, setIndex] = useState(0);
  const [text, setText] = useState("");
  const [deleting, setDeleting] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => {
    if (reduced) return;
    const current = list[index % list.length] ?? "";
    const finished = !deleting && text === current;
    const emptied = deleting && text === "";

    if (finished) {
      if (list.length === 1 && !loop) return;
      timer.current = setTimeout(() => setDeleting(true), holdTime);
    } else if (emptied) {
      setDeleting(false);
      setIndex((i) => (i + 1) % list.length);
    } else {
      timer.current = setTimeout(
        () =>
          setText((prev) =>
            deleting
              ? current.slice(0, prev.length - 1)
              : current.slice(0, prev.length + 1),
          ),
        deleting ? deleteSpeed : typeSpeed,
      );
    }

    return () => clearTimeout(timer.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text, deleting, index, loop, typeSpeed, deleteSpeed, holdTime, reduced]);

  return (
    <span className={cn("inline-flex items-baseline", className)}>
      <span aria-live="polite">{reduced ? list[0] : text}</span>
      {showCursor ? (
        <span
          aria-hidden
          className={cn(
            "ml-0.5 inline-block h-[1em] w-[2px] translate-y-[0.12em] bg-[var(--primary)]",
            "animate-[chaos-blink_1s_steps(1)_infinite]",
            cursorClassName,
          )}
        />
      ) : null}
    </span>
  );
}
