import { SplashCursor } from "./SplashCursor";

export default function SplashCursorDemo() {
  return (
    <div className="relative h-80 w-full overflow-hidden rounded-[var(--radius-xl)] border border-cyan-300/15 bg-[#050610]">
      <SplashCursor
        contained
        DYE_RESOLUTION={900}
        DENSITY_DISSIPATION={3.2}
        SPLAT_RADIUS={0.28}
        SPLAT_FORCE={7600}
        SHADING
        RAINBOW_MODE={false}
        COLOR="#22D3EE"
      />
      <div className="pointer-events-none relative z-[4] flex h-full flex-col justify-between p-7">
        <div className="flex items-center justify-between">
          <p className="font-mono text-xs tracking-[0.22em] text-white/60 uppercase">
            webgl fluid cursor
          </p>
          <span className="rounded-full border border-white/10 bg-white/8 px-3 py-1 text-xs text-white/70 backdrop-blur">
            move / click
          </span>
        </div>
        <div>
          <h3 className="text-4xl font-black tracking-[-0.06em] text-white sm:text-5xl">
            Splash Cursor
          </h3>
          <p className="mt-3 max-w-md text-sm leading-7 text-white/62">
            WebGL feedback dye field with splats, dissipation and shading, matching the ReactBits-style interaction.
          </p>
        </div>
      </div>
    </div>
  );
}
