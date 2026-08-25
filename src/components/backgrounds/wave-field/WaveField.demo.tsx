import { WaveField } from "./WaveField";

export default function WaveFieldDemo() {
  return (
    <WaveField className="min-h-80 w-full max-w-4xl rounded-[var(--radius-xl)] border border-fuchsia-200/10 shadow-2xl">
      <div className="grid min-h-80 place-items-center p-7 text-center">
        <div>
          <p className="text-[10px] tracking-[0.32em] text-fuchsia-100/50 uppercase">Spectral frequency</p>
          <h3 className="mt-4 text-4xl font-medium tracking-[-0.055em] text-white @sm:text-5xl">A field in motion</h3>
        </div>
      </div>
    </WaveField>
  );
}
