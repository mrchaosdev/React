import { FilmStrip } from "./FilmStrip";

const FRAMES = ["var(--primary)", "var(--secondary)", "var(--accent)"].map((tone, i) => ({
  label: `Shot ${i + 1}`,
  content: <div className="size-full" style={{ background: tone }} />,
}));

export default function FilmStripCard() {
  return <FilmStrip className="self-center" frames={FRAMES} frameWidth={260} progress={0.5} />;
}
