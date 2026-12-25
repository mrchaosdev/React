import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import { cn } from "@/lib/cn";

export type GradientTextProps = {
  children: ReactNode;
  className?: string;
  colors?: string[];
  /** Seconds for one full pan. Set animate={false} for a static gradient. */
  speed?: number;
  animate?: boolean;
  angle?: number;
};

/**
 * Background-clip gradient text.
 *
 * `background-clip: text` on a parent does not paint glyphs inside transformed
 * or composited children (SplitText's animated letters end up invisible). So
 * every descendant marked `data-split-piece` paints its own slice of the same
 * gradient, and the offsets are measured here to keep it continuous.
 */
export function GradientText({
  children,
  className,
  // the --gradient-* tokens keep the text legible in light mode
  colors = [
    "var(--gradient-a, var(--primary))",
    "var(--gradient-b, var(--secondary))",
    "var(--gradient-c, var(--accent))",
  ],
  speed = 6,
  animate = true,
  angle = 110,
}: GradientTextProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const stops = [...colors, colors[0]].join(", ");

  useEffect(() => {
    const root = ref.current;
    if (!root) return;

    const measure = () => {
      const pieces = [...root.querySelectorAll<HTMLElement>("[data-split-piece]")];
      if (!pieces.length) return;
      const rects = pieces.map((piece) => piece.getBoundingClientRect());
      const left = Math.min(...rects.map((r) => r.left));
      const width = Math.max(...rects.map((r) => r.right)) - left;
      root.style.setProperty("--chaos-gw", `${width * (animate ? 3 : 1)}px`);
      root.style.setProperty("--chaos-range", `${animate ? width * 2 : 0}px`);
      pieces.forEach((piece, i) => {
        piece.style.setProperty("--chaos-x", `${left - rects[i].left}px`);
      });
    };

    measure();
    void document.fonts?.ready.then(measure);
    const mutations = new MutationObserver(measure);
    mutations.observe(root, { childList: true, subtree: true });
    window.addEventListener("resize", measure);
    return () => {
      mutations.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [animate, children]);

  const style = {
    "--chaos-gradient": `linear-gradient(${angle}deg, ${stops})`,
    backgroundImage: "var(--chaos-gradient)",
    backgroundSize: animate ? "300% 100%" : "100% 100%",
    backgroundPosition: "calc(var(--chaos-pan, 0) * 100%) 50%",
    animation: animate
      ? `chaos-gradient-var ${speed}s ease-in-out infinite`
      : undefined,
  } as CSSProperties;

  return (
    <span
      ref={ref}
      className={cn(
        "bg-clip-text text-transparent [-webkit-background-clip:text]",
        "[&_[data-split-piece]]:bg-clip-text [&_[data-split-piece]]:[-webkit-background-clip:text]",
        "[&_[data-split-piece]]:[background-image:var(--chaos-gradient)]",
        "[&_[data-split-piece]]:[background-size:var(--chaos-gw,100%)_100%]",
        "[&_[data-split-piece]]:[background-position:calc(var(--chaos-x,0px)-var(--chaos-pan,0)*var(--chaos-range,0px))_0]",
        // room for descenders and overhangs, which sit outside a tight letter box
        "[&_[data-split-piece]]:-m-[0.14em] [&_[data-split-piece]]:p-[0.14em]",
        className,
      )}
      style={style}
    >
      {children}
    </span>
  );
}
