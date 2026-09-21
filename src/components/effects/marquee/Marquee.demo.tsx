import { useState } from "react";
import { cn } from "@/lib/cn";
import { Marquee } from "./Marquee";

const TAGS = ["motion", "canvas", "shaders", "scroll", "cursor", "webgl", "css"];

const DIRECTIONS = [
  { value: "left", label: "← left" },
  { value: "right", label: "right →" },
  { value: "up", label: "↑ up" },
  { value: "down", label: "down ↓" },
] as const;

type Direction = (typeof DIRECTIONS)[number]["value"];

/**
 * One marquee, four directions, chosen by the viewer — and nothing wrapped
 * around it. A vertical marquee renders at `h-full`, so it needs a real pixel
 * height; that comes through `className` rather than a parent box, because
 * the height is the only reason the parent would exist.
 */
export default function MarqueeDemo() {
  const [direction, setDirection] = useState<Direction>("left");
  const vertical = direction === "up" || direction === "down";

  return (
    <div className="w-full space-y-5">
      <Marquee
        direction={direction}
        speed={vertical ? 14 : 24}
        gap={vertical ? 20 : 48}
        className={vertical ? "mx-auto h-44 w-44" : undefined}
      >
        {TAGS.map((tag) => (
          <span
            key={tag}
            className="text-2xl font-semibold tracking-tight whitespace-nowrap text-[var(--muted)] sm:text-3xl"
          >
            {tag}
          </span>
        ))}
      </Marquee>

      <div className="flex flex-wrap items-center justify-center gap-1">
        {DIRECTIONS.map((option) => (
          <button
            key={option.value}
            type="button"
            aria-pressed={direction === option.value}
            onClick={() => setDirection(option.value)}
            className={cn(
              "rounded-full px-3 py-1.5 font-mono text-[11px] transition-colors",
              direction === option.value
                ? "bg-[var(--surface-3)] text-[var(--foreground)]"
                : "text-[var(--muted)] hover:text-[var(--foreground)]",
            )}
          >
            {option.label}
          </button>
        ))}
      </div>
    </div>
  );
}
