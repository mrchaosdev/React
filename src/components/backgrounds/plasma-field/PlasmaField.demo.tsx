import { PlasmaField } from "./PlasmaField";

export default function PlasmaFieldDemo() {
  return (
    <PlasmaField className="grid w-full max-w-2xl place-items-center border border-[var(--border)] p-8 text-center">
      <div>
        <p className="font-mono text-xs tracking-[0.22em] text-white/70 uppercase">Shader-like CSS</p>
        <h3 className="mt-4 text-4xl font-black tracking-tight text-white @sm:text-5xl">Plasma Field</h3>
        <p className="mx-auto mt-4 max-w-md text-sm leading-relaxed text-white/70">A loud animated background without canvas, WebGL or image assets.</p>
      </div>
    </PlasmaField>
  );
}
