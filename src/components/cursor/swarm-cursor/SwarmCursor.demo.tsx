import { MousePointer2, Sparkles } from "lucide-react";
import { SwarmCursor } from "./SwarmCursor";

export default function SwarmCursorDemo() {
  return (
    <div className="w-full max-w-4xl">
      <div className="relative h-[380px] w-full overflow-hidden rounded-[var(--radius-xl)] border border-white/10 bg-[#050609] shadow-2xl">
        <div className="pointer-events-none absolute inset-0 opacity-30 [background-image:linear-gradient(rgba(255,255,255,.045)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,.045)_1px,transparent_1px)] [background-size:42px_42px]" />
        <div className="pointer-events-none absolute -top-28 left-1/2 h-64 w-96 -translate-x-1/2 rounded-full bg-cyan-400/10 blur-[90px]" />

        <SwarmCursor
          color="#f8fafc"
          accentColor="#67e8f9"
          count={22}
          size={3.8}
          merge={0.68}
          glow={0.95}
          speed={1.7}
          spread={112}
          separation={0.28}
          wander={0.22}
          trail={0.22}
          scatterOnClick
        >
          <div className="flex size-full flex-col justify-between p-5 text-white @sm:p-8">
            <div className="flex items-center justify-between font-mono text-[9px] tracking-[0.22em] text-white/35 uppercase">
              <span className="flex items-center gap-2">
                <Sparkles className="size-3.5 text-cyan-300" />
                Particle intelligence
              </span>
              <span>22 agents · live</span>
            </div>

            <div className="mx-auto flex flex-col items-center">
              <span className="grid size-10 place-items-center rounded-full border border-cyan-200/20 bg-cyan-200/[0.06] text-cyan-100/70 shadow-[0_0_32px_rgba(103,232,249,.14)]">
                <MousePointer2 className="size-4" />
              </span>
              <p className="mt-3 font-mono text-[9px] tracking-[0.2em] text-white/35 uppercase">
                Move · click to scatter
              </p>
            </div>

            <div className="flex items-end justify-between gap-4">
              <div>
                <h3 className="text-2xl font-medium tracking-[-0.04em] @sm:text-3xl">
                  A cursor with instinct.
                </h3>
                <p className="mt-1 text-xs text-white/35">
                  Flocking, orbiting and liquid trail fusion.
                </p>
              </div>
              <span className="hidden rounded-full border border-white/10 px-3 py-1.5 font-mono text-[9px] text-white/35 uppercase @sm:block">
                WebGL / OGL
              </span>
            </div>
          </div>
        </SwarmCursor>
      </div>
    </div>
  );
}
