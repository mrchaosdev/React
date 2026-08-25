import { ArrowUpRight, Fingerprint, ShieldCheck } from "lucide-react";
import { HologramCard } from "./HologramCard";

export default function HologramCardDemo() {
  return (
    <HologramCard className="w-full max-w-md">
      <div className="p-7">
        <div className="flex items-start justify-between gap-6">
          <div>
            <p className="font-mono text-[10px] tracking-[0.24em] text-[var(--primary)] uppercase">
              Identity pass
            </p>
            <h3 className="mt-4 text-3xl font-black tracking-[-0.05em]">CHAOS-09</h3>
          </div>
          <div className="grid size-12 place-items-center rounded-2xl border border-[var(--border)] bg-[color-mix(in_oklab,var(--surface)_72%,transparent)]">
            <Fingerprint className="size-5 text-[var(--secondary)]" />
          </div>
        </div>

        <div className="mt-8 grid grid-cols-[1fr_auto] gap-4 rounded-[var(--radius-lg)] border border-[var(--border)] bg-[color-mix(in_oklab,var(--background)_42%,transparent)] p-4 backdrop-blur">
          <div>
            <p className="text-sm font-semibold">Frontend Systems</p>
            <p className="mt-1 text-xs leading-relaxed text-[var(--muted)]">
              Motion, effects, sections and templates.
            </p>
          </div>
          <ShieldCheck className="size-5 text-[var(--primary)]" />
        </div>

        <div className="mt-6 flex items-center justify-between border-t border-[var(--border)] pt-5">
          <span className="font-mono text-[10px] tracking-[0.2em] text-[var(--muted)] uppercase">
            Valid / 2026
          </span>
          <span className="inline-flex items-center gap-1.5 text-xs text-[var(--foreground)]">
            Open file <ArrowUpRight className="size-3.5" />
          </span>
        </div>
      </div>
    </HologramCard>
  );
}
