import { Meteors } from "./Meteors";

export default function MeteorsDemo() {
  return (
    <div className="relative h-64 w-full overflow-hidden rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--surface)]">
      <Meteors count={18} />
      <div className="relative grid h-full place-items-center">
        <p className="font-mono text-xs tracking-[0.25em] text-[var(--muted)] uppercase">
          meteor shower
        </p>
      </div>
    </div>
  );
}
