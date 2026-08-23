import { GlitchText } from "./GlitchText";

export default function GlitchTextDemo() {
  return (
    <div className="flex flex-col items-center gap-3">
      <GlitchText text="DECRYPT_ON_HOVER" className="text-2xl font-semibold sm:text-3xl" />
      <p className="font-mono text-[11px] tracking-wider text-[var(--muted)] uppercase">
        hover to decode
      </p>
    </div>
  );
}
