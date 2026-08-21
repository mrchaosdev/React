import { Starfield } from "./Starfield";

export default function StarfieldDemo() {
  return (
    <div className="grid w-full gap-4 sm:grid-cols-2">
      <div className="relative h-64 overflow-hidden rounded-[var(--radius-md)] border border-[var(--border)] bg-black">
        <Starfield count={220} speed={0.6} warp={false} />
        <p className="relative grid h-full place-items-center font-mono text-xs text-white/60">
          drifting stars
        </p>
      </div>
      <div className="relative h-64 overflow-hidden rounded-[var(--radius-md)] border border-[var(--border)] bg-black">
        <Starfield count={260} speed={2.4} />
        <p className="relative grid h-full place-items-center font-mono text-xs text-white/60">
          warp speed
        </p>
      </div>
    </div>
  );
}
