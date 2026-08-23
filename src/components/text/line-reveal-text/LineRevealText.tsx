import { useEffect, type ComponentType, type HTMLAttributes, type Ref } from "react";
import gsap from "gsap";
import { SplitText } from "gsap/SplitText";
import { cn } from "@/lib/cn";
import { useInView } from "@/hooks/useInView";
import { useReducedMotion } from "@/hooks/useReducedMotion";

gsap.registerPlugin(SplitText);

export type LineRevealTextProps = {
  text: string;
  className?: string;
  lineClassName?: string;
  duration?: number;
  stagger?: number;
  delay?: number;
  once?: boolean;
  as?: "h1" | "h2" | "h3" | "p" | "div";
};

/**
 * Each line slides up out of its own mask as the block scrolls into view —
 * the "agency site heading" reveal. GSAP's SplitText does the actual line
 * splitting: it measures real wrapped lines (so it stays correct across
 * font loads and resizes via `autoSplit`), not a naive split on "\n" the
 * way the plain SplitText component in this library does. `mask: "lines"`
 * is what wraps each line in its own overflow-hidden clip for free.
 */
export function LineRevealText({
  text,
  className,
  lineClassName,
  duration = 0.9,
  stagger = 0.12,
  delay = 0,
  once = true,
  as = "div",
}: LineRevealTextProps) {
  const reduced = useReducedMotion();
  const { ref, inView } = useInView<HTMLElement>({ once, threshold: 0.3 });
  // Rendering through a plainly-typed alias, same as Container.tsx: once
  // anything in the app imports @react-three/fiber, its global
  // JSX.IntrinsicElements merge makes TypeScript's per-tag prop lookup
  // (className, ref, ...) collapse to `never` across a raw `ElementType`.
  const Tag = as as unknown as ComponentType<
    HTMLAttributes<HTMLElement> & { ref?: Ref<HTMLElement> }
  >;

  useEffect(() => {
    const node = ref.current;
    if (!node || reduced || !inView) return;

    const split = SplitText.create(node, {
      type: "lines",
      mask: "lines",
      linesClass: lineClassName,
      autoSplit: true,
      onSplit: (self) =>
        gsap.from(self.lines, {
          yPercent: 100,
          opacity: 0,
          duration,
          stagger,
          delay,
          ease: "expo.out",
        }),
    });

    return () => split.revert();
  }, [ref, inView, reduced, duration, stagger, delay, lineClassName]);

  if (reduced) {
    return <Tag className={className}>{text}</Tag>;
  }

  return (
    <Tag ref={ref} className={cn(className)}>
      {text}
    </Tag>
  );
}
