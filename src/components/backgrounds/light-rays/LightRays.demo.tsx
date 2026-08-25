import { LightRays } from "./LightRays";

export default function LightRaysDemo() {
  return (
    <LightRays className="min-h-80 w-full max-w-4xl rounded-[var(--radius-xl)] border border-white/10 shadow-2xl">
      <div className="grid min-h-80 place-items-center p-8 text-center">
        <div>
          <p className="text-[10px] font-medium tracking-[0.32em] text-sky-100/55 uppercase">Luminous / 01</p>
          <h3 className="mt-4 text-5xl font-light tracking-[-0.065em] text-white @sm:text-6xl">Into the light</h3>
          <p className="mx-auto mt-4 max-w-sm text-sm leading-relaxed text-white/45">Volumetric rays bend gently toward the cursor.</p>
        </div>
      </div>
    </LightRays>
  );
}
