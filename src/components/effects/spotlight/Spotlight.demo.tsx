import { Spotlight } from "./Spotlight";

export default function SpotlightDemo() {
  return (
    <div className="grid w-full max-w-2xl gap-4 sm:grid-cols-2">
      {["Move the pointer over me", "Each box lights on its own"].map((text, i) => (
        <Spotlight key={i} color={i === 1 ? "var(--secondary)" : undefined}>
          <div className="flex h-40 items-center justify-center p-6 text-center text-sm text-[var(--muted)]">
            {text}
          </div>
        </Spotlight>
      ))}
    </div>
  );
}
