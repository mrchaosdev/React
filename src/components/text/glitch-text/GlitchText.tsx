import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrambleTextPlugin } from "gsap/ScrambleTextPlugin";
import { cn } from "@/lib/cn";
import { useInView } from "@/hooks/useInView";
import { useReducedMotion } from "@/hooks/useReducedMotion";

gsap.registerPlugin(ScrambleTextPlugin);

export type GlitchTextProps = {
  text: string;
  className?: string;
  trigger?: "hover" | "view" | "mount";
  /** Seconds the full decode takes. */
  duration?: number;
  /** Higher scrambles faster per character. */
  speed?: number;
  chars?: string;
};

const DEFAULT_CHARS = "!<>-_\\/[]{}=+*^?#$%&@01";

/**
 * Hover-to-decrypt heading, built on GSAP's ScrambleTextPlugin rather than
 * the hand-rolled RAF loop the plain Scramble Text component uses. The
 * still-scrambling characters get their own class (`newClass`/`oldClass`
 * are the plugin's hooks for this) so they can carry a glow the settled
 * ones don't — that colour pop while decoding is what reads as "glitch"
 * rather than just "cycling characters".
 *
 * Two guards below exist because of the same underlying browser quirk:
 * Chromium re-fires `mouseenter` on this element whenever the DOM under a
 * stationary cursor is replaced, and the scramble rewrites its child every
 * frame — confirmed directly against a raw listener (50+ enters, 0 leaves,
 * across a single continuous hover). Left unguarded, every one of those
 * re-fires restarted the tween a couple of frames in, so it never reached
 * the real text.
 */
export function GlitchText({
  text,
  className,
  trigger = "hover",
  duration = 1,
  speed = 0.4,
  chars = DEFAULT_CHARS,
}: GlitchTextProps) {
  const reduced = useReducedMotion();
  const { ref, inView } = useInView<HTMLSpanElement>({ once: true, threshold: 0.4 });
  const wrapperRef = useRef<HTMLSpanElement>(null);
  const tweenRef = useRef<gsap.core.Tween | null>(null);
  // True once a decode has finished and the pointer has genuinely left
  // since — the only condition under which a fresh mouseenter should be
  // allowed to restart it. Chromium never fires a spurious mouseleave to
  // match its spurious mouseenters, so this stays a reliable signal.
  const canRestartRef = useRef(true);

  useEffect(() => {
    const run = () => {
      const node = ref.current;
      if (!node || reduced) return;
      if (tweenRef.current?.isActive() || !canRestartRef.current) return;
      canRestartRef.current = false;
      tweenRef.current = gsap.to(node, {
        duration,
        scrambleText: {
          text,
          chars,
          speed,
          newClass: "chaos-glitch-settled",
          oldClass: "chaos-glitch-scrambling",
        },
        ease: "none",
      });
    };

    if (trigger === "mount" || (trigger === "view" && inView)) {
      if (!reduced) run();
      return;
    }

    if (trigger !== "hover" || reduced) return;

    const wrapper = wrapperRef.current;
    if (!wrapper) return;
    const onLeave = () => {
      canRestartRef.current = true;
    };
    wrapper.addEventListener("mouseenter", run);
    wrapper.addEventListener("mouseleave", onLeave);
    return () => {
      wrapper.removeEventListener("mouseenter", run);
      wrapper.removeEventListener("mouseleave", onLeave);
    };
  }, [ref, trigger, inView, reduced, text, chars, speed, duration]);

  useEffect(() => {
    return () => {
      tweenRef.current?.kill();
    };
  }, []);

  if (reduced) {
    return <span className={className}>{text}</span>;
  }

  return (
    // ScrambleTextPlugin's visible character count wobbles mid-decode, so
    // this reserves the full text's width up front — keeps the box (and
    // its hover hit area) from resizing every frame, on top of the guards
    // in the effect above.
    <span
      ref={wrapperRef}
      className={cn("inline-block whitespace-nowrap font-mono", className)}
      style={{ minWidth: `${text.length}ch` }}
    >
      <span ref={ref} aria-label={text}>
        {text}
      </span>
    </span>
  );
}
