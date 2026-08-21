import { TypewriterText } from "./TypewriterText";

export default function TypewriterTextDemo() {
  return (
    <div className="text-center font-mono text-xl sm:text-2xl">
      <span className="text-[var(--muted)]">const stack = </span>
      <TypewriterText
        words={["react", "motion", "webgl", "chaos"]}
        className="font-semibold text-[var(--foreground)]"
      />
    </div>
  );
}
