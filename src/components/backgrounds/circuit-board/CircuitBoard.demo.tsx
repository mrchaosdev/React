import { CircuitBoard } from "./CircuitBoard";

export default function CircuitBoardDemo() {
  return (
    <CircuitBoard className="min-h-80 w-full max-w-4xl rounded-[var(--radius-xl)] border border-emerald-300/15 shadow-2xl">
      <div className="flex min-h-80 flex-col justify-between p-7 @sm:p-9">
        <div className="flex items-center justify-between font-mono text-[10px] tracking-[0.2em] text-emerald-200/60 uppercase">
          <span>Node network</span><span>Live · 42</span>
        </div>
        <div className="max-w-md rounded-2xl border border-white/10 bg-black/35 p-5 backdrop-blur-md">
          <p className="text-sm font-medium text-emerald-100">Signal path established</p>
          <p className="mt-1 text-xs leading-relaxed text-white/45">Move across the board to inspect the active cluster.</p>
        </div>
      </div>
    </CircuitBoard>
  );
}
