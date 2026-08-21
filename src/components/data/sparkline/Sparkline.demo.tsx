import { Sparkline } from "./Sparkline";

const UP = [4, 6, 5, 8, 7, 10, 9, 13, 12, 16];
const DOWN = [16, 14, 15, 11, 12, 9, 10, 6, 7, 4];

export default function SparklineDemo() {
  return (
    <div className="grid w-full max-w-sm gap-4 sm:grid-cols-2">
      <div className="rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--surface)] p-4">
        <p className="text-xs text-[var(--muted)]">Revenue</p>
        <p className="mt-1 text-lg font-semibold">$16.2k</p>
        <Sparkline data={UP} className="mt-3" color="#4ade80" />
      </div>
      <div className="rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--surface)] p-4">
        <p className="text-xs text-[var(--muted)]">Errors</p>
        <p className="mt-1 text-lg font-semibold">4 / min</p>
        <Sparkline data={DOWN} className="mt-3" color="#f43f5e" />
      </div>
    </div>
  );
}
