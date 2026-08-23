import { Sparkles } from "lucide-react";
import { Card3D } from "./Card3D";

export default function Card3DDemo() {
  return (
    <div className="flex w-full flex-wrap items-center justify-center gap-8 [perspective:1200px]">
      <Card3D
        className="aspect-[4/5] w-full max-w-72"
        max={16}
        depth={70}
        layers={[
          <div key="tag" className="p-5">
            <span className="rounded-full border border-[var(--border-strong)] bg-[var(--surface)]/80 px-2.5 py-1 font-mono text-[10px] tracking-wider text-[var(--muted)] uppercase backdrop-blur-sm">
              featured
            </span>
          </div>,
          <div key="icon" className="grid h-full place-items-center">
            <span className="grid size-16 place-items-center rounded-2xl bg-[linear-gradient(135deg,var(--primary),var(--secondary))] shadow-[var(--shadow-md)]">
              <Sparkles className="size-7 text-white" />
            </span>
          </div>,
          <div key="label" className="flex h-full flex-col justify-end p-5">
            <p className="text-lg font-semibold text-white drop-shadow-md">
              Real depth
            </p>
            <p className="text-xs text-white/70 drop-shadow-md">
              not just a tilt
            </p>
          </div>,
        ]}
      >
        <div className="size-full rounded-[var(--radius-lg)] border border-[var(--border)] bg-[linear-gradient(160deg,var(--surface-2),var(--surface))] shadow-[var(--shadow-md)]" />
      </Card3D>

      <p className="max-w-[180px] text-center text-xs text-[var(--muted)]">
        Move the pointer over the card — the badge, icon and label float at
        three separate depths, not one flat plane.
      </p>
    </div>
  );
}
