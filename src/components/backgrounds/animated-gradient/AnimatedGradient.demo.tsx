import { AnimatedGradient } from "./AnimatedGradient";

const VARIANTS = ["mesh", "linear", "conic"] as const;

export default function AnimatedGradientDemo() {
  return (
    <div className="grid w-full gap-4 sm:grid-cols-3">
      {VARIANTS.map((variant) => (
        <div
          key={variant}
          className="relative h-48 overflow-hidden rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--background)]"
        >
          <AnimatedGradient variant={variant} blur={variant === "mesh" ? 30 : 0} />
          <p className="relative grid h-full place-items-center font-mono text-xs text-white/80">
            {variant}
          </p>
        </div>
      ))}
    </div>
  );
}
