import { useState } from "react";
import { SlideButton } from "./SlideButton";

export default function SlideButtonDemo() {
  const [round, setRound] = useState(0);
  return (
    <div className="flex w-full flex-col items-center gap-4">
      <SlideButton key={round} doneLabel="Paid" onConfirm={() => setTimeout(() => setRound(round + 1), 2200)}>Slide to pay €12</SlideButton>
      <p className="text-sm text-[var(--muted)]">Let go halfway and nothing happens.</p>
    </div>
  );
}
