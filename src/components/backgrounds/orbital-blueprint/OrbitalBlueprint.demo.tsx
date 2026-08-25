import { OrbitalBlueprint } from "./OrbitalBlueprint";

export default function OrbitalBlueprintDemo() {
  return (
    <OrbitalBlueprint className="min-h-80 w-full max-w-4xl rounded-[var(--radius-xl)] border border-sky-200/10 shadow-2xl">
      <div className="flex min-h-80 items-center p-7 @sm:p-10">
        <div className="max-w-[15rem] font-mono text-[10px] leading-5 tracking-[0.18em] text-sky-100/45 uppercase">
          <p className="text-sky-100/80">Kepler object 06</p>
          <div className="my-4 h-px bg-gradient-to-r from-sky-300/60 to-transparent" />
          <p>Orbital velocity · 29.78 km/s</p>
          <p>Inclination · 18.4°</p>
          <p>Telemetry · nominal</p>
        </div>
      </div>
    </OrbitalBlueprint>
  );
}
