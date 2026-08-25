import { TopographicLines } from "./TopographicLines";

export default function TopographicLinesDemo() {
  return (
    <TopographicLines className="min-h-80 w-full max-w-4xl rounded-[var(--radius-xl)] border border-white/10 shadow-2xl">
      <div className="flex min-h-80 items-end p-7 @sm:p-10">
        <div>
          <p className="font-mono text-[10px] tracking-[0.28em] text-emerald-200/70 uppercase">47.6062° N · 122.3321° W</p>
          <h3 className="mt-3 text-3xl font-semibold tracking-[-0.04em] text-white @sm:text-4xl">Terrain, alive.</h3>
          <p className="mt-2 max-w-sm text-sm text-white/50">Procedural elevation with a local pointer ripple.</p>
        </div>
      </div>
    </TopographicLines>
  );
}
