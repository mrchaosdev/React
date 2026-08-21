import { Marquee } from "./Marquee";

const TAGS = ["motion", "canvas", "shaders", "scroll", "cursor", "webgl", "css"];

export default function MarqueeDemo() {
  return (
    <div className="w-full space-y-4">
      <Marquee speed={22}>
        {TAGS.map((tag) => (
          <span
            key={tag}
            className="rounded-full border border-[var(--border)] bg-[var(--surface-2)] px-4 py-2 font-mono text-xs"
          >
            {tag}
          </span>
        ))}
      </Marquee>
      <Marquee speed={30} direction="right">
        {TAGS.map((tag) => (
          <span key={tag} className="text-2xl font-semibold text-[var(--muted)]">
            {tag}
          </span>
        ))}
      </Marquee>
    </div>
  );
}
