import { GlowBorder } from "./GlowBorder";

export default function GlowBorderDemo() {
  return (
    <div className="grid w-full max-w-xl gap-6 sm:grid-cols-2">
      <GlowBorder>
        <div className="p-6">
          <p className="text-sm font-semibold">Always on</p>
          <p className="mt-2 text-xs text-[var(--muted)]">
            Conic border plus a blurred copy behind it.
          </p>
        </div>
      </GlowBorder>
      <GlowBorder hoverOnly color="var(--accent)" secondaryColor="var(--primary)">
        <div className="p-6">
          <p className="text-sm font-semibold">Hover only</p>
          <p className="mt-2 text-xs text-[var(--muted)]">
            Same effect, revealed on hover.
          </p>
        </div>
      </GlowBorder>
    </div>
  );
}
