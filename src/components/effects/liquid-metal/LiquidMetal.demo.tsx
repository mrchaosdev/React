import { LiquidMetal } from "./LiquidMetal";

export default function LiquidMetalDemo() {
  return (
    <div className="grid min-h-56 w-full place-items-center rounded-[var(--radius-xl)] border border-[var(--border)] bg-[radial-gradient(circle_at_50%_0%,color-mix(in_oklab,var(--primary)_18%,transparent),transparent_55%),var(--surface)] p-8 text-center">
      <LiquidMetal text="LIQUID METAL" className="text-5xl font-black tracking-[-0.08em] @sm:text-7xl" />
    </div>
  );
}
