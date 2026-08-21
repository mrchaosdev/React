import { BlurText } from "./BlurText";

export default function BlurTextDemo() {
  return (
    <div className="flex flex-col items-center gap-4 text-center">
      <BlurText
        text="Focus arrives one word at a time"
        className="text-3xl font-semibold tracking-tight sm:text-4xl"
      />
      <BlurText
        by="char"
        text="character mode, tighter stagger"
        stagger={0.02}
        className="font-mono text-xs tracking-[0.2em] text-[var(--muted)] uppercase"
      />
    </div>
  );
}
