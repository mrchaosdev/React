import { RetroGrid } from "./RetroGrid";

export default function RetroGridDemo() {
  return (
    <RetroGrid className="min-h-80 w-full max-w-4xl rounded-[var(--radius-xl)] border border-fuchsia-300/15 shadow-2xl">
      <div className="flex min-h-80 items-start justify-between p-7 font-mono text-[10px] tracking-[0.22em] text-fuchsia-100/55 uppercase @sm:p-9">
        <span>Night drive</span><span>2086 / Tokyo</span>
      </div>
    </RetroGrid>
  );
}
