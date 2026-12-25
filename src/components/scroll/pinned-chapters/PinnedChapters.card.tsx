import { PinnedChapters } from "./PinnedChapters";

const CHAPTERS = ["Sketch", "Prototype", "Ship"].map((title) => ({
  title,
  content: (
    <div className="flex size-full items-end bg-[var(--surface-2)] p-4">
      <p className="font-display text-4xl font-bold tracking-tight">{title}</p>
    </div>
  ),
}));

export default function PinnedChaptersCard() {
  return <PinnedChapters className="w-full" height={300} progress={0.5} chapters={CHAPTERS} />;
}
