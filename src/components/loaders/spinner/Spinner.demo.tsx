import { Spinner } from "./Spinner";

export default function SpinnerDemo() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-10">
      <div className="flex flex-col items-center gap-2">
        <Spinner variant="ring" />
        <span className="font-mono text-[10px] text-[var(--muted)]">ring</span>
      </div>
      <div className="flex flex-col items-center gap-2">
        <Spinner variant="dots" color="var(--secondary)" />
        <span className="font-mono text-[10px] text-[var(--muted)]">dots</span>
      </div>
      <div className="flex flex-col items-center gap-2">
        <Spinner variant="bars" color="var(--accent)" size={28} />
        <span className="font-mono text-[10px] text-[var(--muted)]">bars</span>
      </div>
    </div>
  );
}
