import { SplitText } from "./SplitText";

export default function SplitTextDemo() {
  return (
    <div className="flex flex-col items-center gap-6 text-center">
      <SplitText
        as="h3"
        text="Split by character"
        className="text-3xl font-semibold tracking-tight sm:text-4xl"
      />
      <SplitText
        by="word"
        text="or split by word, with a slower stagger"
        stagger={0.06}
        className="text-sm text-[var(--muted)]"
      />
    </div>
  );
}
