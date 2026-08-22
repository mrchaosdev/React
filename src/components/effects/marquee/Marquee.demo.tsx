import { Marquee } from "./Marquee";

const TAGS = ["motion", "canvas", "shaders", "scroll", "cursor", "webgl", "css"];
const STEPS = ["build", "ship", "iterate", "compose", "reuse"];

export default function MarqueeDemo() {
  return (
    <div className="flex w-full flex-col items-center gap-6 sm:flex-row sm:justify-center">
      <div className="flex w-full flex-col justify-center gap-8 sm:max-w-md">
        <Marquee speed={22}>
          {TAGS.map((tag) => (
            <span
              key={tag}
              className="inline-flex rounded-full border border-[var(--border)] bg-[var(--surface-2)] px-4 py-2 font-mono text-xs"
            >
              {tag}
            </span>
          ))}
        </Marquee>
        <Marquee speed={30} direction="right">
          {TAGS.map((tag) => (
            <span key={tag} className="text-2xl font-semibold text-[var(--muted)]">
              {tag}
            </span>
          ))}
        </Marquee>
      </div>

      {/* Fixed height on purpose — a vertical Marquee needs its parent to
          resolve to a real pixel height (it renders itself at h-full), and
          stretching this off a flex/grid row's auto sizing is exactly the
          kind of indeterminate-height loop that blows up unpredictably. */}
      <div className="h-48 w-32 shrink-0 overflow-hidden rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--surface-2)] p-1">
        <Marquee direction="up" speed={12} gap={10} className="h-full">
          {STEPS.map((step) => (
            <span
              key={step}
              className="inline-flex h-10 w-full items-center justify-center rounded-[var(--radius-sm)] bg-[var(--surface-3)] px-3 font-mono text-[11px] text-[var(--muted)]"
            >
              {step}
            </span>
          ))}
        </Marquee>
      </div>
    </div>
  );
}
