import { ScrollVelocity } from "./ScrollVelocity";

export default function ScrollVelocityDemo() {
  return (
    <div className="w-full space-y-4">
      <p className="text-center font-mono text-xs text-[var(--muted)]">
        scroll the page — the track speeds up and flips direction
      </p>
      <ScrollVelocity>
        {["CHAOS", "UI", "MOTION", "EFFECTS"].map((word) => (
          <span
            key={word}
            className="text-4xl font-bold tracking-tight text-[var(--muted)] sm:text-6xl"
          >
            {word}
          </span>
        ))}
      </ScrollVelocity>
    </div>
  );
}
