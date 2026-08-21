import { RotatingWords } from "./RotatingWords";

export default function RotatingWordsDemo() {
  return (
    <div className="flex flex-col items-center gap-6 text-center">
      <p className="text-2xl font-semibold tracking-tight sm:text-3xl">
        Build something{" "}
        <RotatingWords
          words={["fast", "weird", "beautiful", "yours"]}
          className="text-[var(--primary)]"
        />
      </p>
      <p className="text-sm text-[var(--muted)]">
        flip mode:{" "}
        <RotatingWords
          mode="flip"
          words={["motion", "canvas", "shaders"]}
          className="font-mono text-[var(--secondary)]"
        />
      </p>
    </div>
  );
}
