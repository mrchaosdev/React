import { ScrambleText } from "./ScrambleText";

export default function ScrambleTextDemo() {
  return (
    <div className="flex flex-col items-center gap-4 text-center">
      <ScrambleText
        text="DECODING CHAOS"
        className="text-3xl font-bold tracking-[0.15em] sm:text-4xl"
      />
      <ScrambleText
        text="hover to run again"
        trigger="hover"
        className="cursor-pointer text-xs tracking-[0.25em] text-[var(--muted)] uppercase"
      />
    </div>
  );
}
