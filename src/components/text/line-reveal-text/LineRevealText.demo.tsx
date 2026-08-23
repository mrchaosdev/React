import { LineRevealText } from "./LineRevealText";

export default function LineRevealTextDemo() {
  return (
    <div className="max-w-sm">
      <LineRevealText
        as="h3"
        className="text-2xl font-semibold text-[var(--foreground)] sm:text-3xl"
        text="Every line lifts out from behind its own mask as it scrolls into view."
      />
    </div>
  );
}
