import { DotCursor } from "./DotCursor";

export default function DotCursorDemo() {
  return (
    <div className="relative h-72 w-full overflow-hidden rounded-[var(--radius-xl)] border border-[var(--border)] bg-[#050610]">
      <DotCursor contained color="#67E8F9" secondaryColor="#A78BFA" />
      <div className="relative z-[1] grid h-full place-items-center gap-4 p-6 text-center">
        <div>
          <p className="font-mono text-xs tracking-[0.22em] text-cyan-200/70 uppercase">
            luminous dot cursor
          </p>
          <h3 className="mt-3 text-3xl font-black tracking-[-0.05em] text-white">
            Hover the actions
          </h3>
        </div>
        <div className="flex flex-wrap justify-center gap-3">
          <button className="rounded-full border border-white/12 bg-white/8 px-5 py-2.5 text-xs text-white backdrop-blur transition-colors hover:bg-white/14">
            Magnetic link
          </button>
          <button className="rounded-full border border-cyan-300/25 bg-cyan-300/10 px-5 py-2.5 text-xs text-cyan-100 backdrop-blur transition-colors hover:bg-cyan-300/18">
            Glow target
          </button>
        </div>
      </div>
    </div>
  );
}
