import { useRef } from "react";
import { FilmStrip } from "./FilmStrip";

const TONES = ["var(--primary)", "var(--secondary)", "var(--accent)", "var(--foreground)", "var(--primary)"];
const FRAMES = ["Opening", "Wide shot", "Close up", "Cutaway", "Titles"].map((label, i) => ({
  label,
  content: (
    <div className="relative size-full">
      <span
        className="absolute rounded-full"
        style={{ background: TONES[i], width: "46%", aspectRatio: "1", left: `${6 + i * 12}%`, top: `${40 - i * 9}%` }}
      />
      <span className="absolute bottom-2 left-3 text-sm font-semibold">{label}</span>
    </div>
  ),
}));

export default function FilmStripDemo() {
  const scrollRef = useRef<HTMLDivElement>(null);

  return (
    <div
      ref={scrollRef}
      tabIndex={0}
      aria-label="Scrollable demo"
      className="relative h-[420px] w-full overflow-y-auto rounded-[var(--radius-md)] border border-[var(--border)]"
    >
      <p className="pt-32 pb-40 text-center text-sm text-[var(--muted)]">Scroll to run the reel</p>
      <FilmStrip frames={FRAMES} frameWidth={220} container={scrollRef} />
      <div className="h-80" />
    </div>
  );
}
