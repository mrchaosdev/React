import { ArrowUpRight, Sparkles } from "lucide-react";
import { Card3D } from "./Card3D";

export default function Card3DDemo() {
  return (
    <div className="flex w-full flex-wrap items-center justify-center gap-8 [perspective:1200px]">
      <Card3D
        className="aspect-[4/5] w-full max-w-80"
        max={17}
        depth={86}
        layers={[
          <div key="tag" className="flex items-start justify-between p-5">
            <span className="rounded-full border border-white/15 bg-black/35 px-3 py-1 font-mono text-[10px] tracking-[0.18em] text-white/80 uppercase backdrop-blur-md">
              personal asset
            </span>
            <span className="grid size-9 place-items-center rounded-full border border-white/15 bg-white/10 text-white backdrop-blur-md">
              <ArrowUpRight className="size-4" />
            </span>
          </div>,
          <div key="icon" className="grid h-full place-items-center">
            <span className="grid size-20 place-items-center rounded-3xl border border-white/15 bg-white/10 shadow-[0_24px_70px_-28px_var(--primary)] backdrop-blur-xl">
              <Sparkles className="size-8 text-white" />
            </span>
          </div>,
          <div key="label" className="flex h-full flex-col justify-end p-6">
            <p className="text-2xl font-black tracking-[-0.05em] text-white drop-shadow-lg">
              Chaos visual
            </p>
            <p className="mt-1 max-w-44 text-xs leading-relaxed text-white/72 drop-shadow-md">
              Image-backed depth card with floating UI layers.
            </p>
          </div>,
        ]}
      >
        <div className="relative size-full overflow-hidden rounded-[var(--radius-xl)] border border-white/10 bg-black shadow-[0_30px_90px_-40px_var(--primary)]">
          <img
            src="/images/chaosjpg.jpg"
            alt="Chaos visual"
            className="size-full object-cover opacity-90 saturate-125"
          />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_18%,transparent,rgba(0,0,0,0.22)_48%,rgba(0,0,0,0.76)),linear-gradient(180deg,transparent,rgba(0,0,0,0.82))]" />
          <div className="absolute inset-0 bg-[linear-gradient(115deg,transparent_0_38%,rgba(255,255,255,0.18)_48%,transparent_58%_100%)] mix-blend-overlay" />
        </div>
      </Card3D>

      <p className="max-w-[190px] text-center text-xs leading-relaxed text-[var(--muted)]">
        Move pointer over the image card. The badge, icon and label float at separate depths.
      </p>
    </div>
  );
}
