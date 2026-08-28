import { TrailCursor } from "./TrailCursor";

export default function TrailCursorDemo() {
  return (
    <div className="relative h-80 w-full overflow-hidden rounded-[var(--radius-xl)] border border-[var(--border)] bg-[#050610]">
      <TrailCursor
        contained
        color="#67E8F9"
        secondaryColor="#A78BFA"
        trailLength={44}
        trailWidth={9}
        glowIntensity={2.15}
        glowSpread={1.35}
        hotspot={0.72}
        brightness={1.42}
        pulseSpeed={1.15}
        noiseStrength={0.04}
      />
      <div className="pointer-events-none relative z-[2] flex h-full flex-col justify-between p-7">
        <div className="flex items-center justify-between">
          <span className="rounded-full border border-white/10 bg-white/8 px-3 py-1 font-mono text-[10px] tracking-[0.2em] text-white/70 uppercase backdrop-blur">
            glow smoke cursor
          </span>
          <div className="flex gap-2">
            <span className="size-4 rounded-full bg-[#67E8F9] shadow-[0_0_24px_#67E8F9]" />
            <span className="size-4 rounded-full bg-[#A78BFA] shadow-[0_0_24px_#A78BFA]" />
            <span className="size-4 rounded-full bg-[#F472B6] shadow-[0_0_24px_#F472B6]" />
          </div>
        </div>
        <div>
          <h3 className="max-w-lg text-3xl font-black tracking-[-0.06em] text-white sm:text-5xl">
            Move inside the panel
          </h3>
          <p className="mt-3 max-w-md text-sm leading-7 text-white/62">
            Shader-based luminous trail with taper, pulse, hotspot, grain and custom colors.
          </p>
        </div>
      </div>
    </div>
  );
}
