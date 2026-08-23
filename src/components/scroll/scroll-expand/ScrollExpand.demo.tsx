import { ScrollExpand } from "./ScrollExpand";

const PLACEHOLDER_SRC =
  "data:image/svg+xml," +
  encodeURIComponent(
    "<svg xmlns='http://www.w3.org/2000/svg' width='800' height='1000'>" +
      "<defs><linearGradient id='g' x1='0' y1='0' x2='1' y2='1'>" +
      "<stop offset='0%' stop-color='#994ff3'/><stop offset='100%' stop-color='#4fc4cf'/>" +
      "</linearGradient></defs><rect width='800' height='1000' fill='url(#g)'/></svg>",
  );

export default function ScrollExpandDemo() {
  return (
    <div className="flex w-full max-w-lg flex-col items-center gap-3">
      <div className="h-96 w-full overflow-hidden rounded-[var(--radius-lg)] border border-[var(--border)]">
        <ScrollExpand
          src={PLACEHOLDER_SRC}
          alt="Placeholder gradient"
          title="Built to scale"
          scrollHint="Scroll"
          scrollDistance={1.4}
        >
          <h2 className="text-xl font-semibold text-white">Every pixel, everywhere</h2>
          <p className="mt-2 max-w-xs text-sm text-white/80">
            The frame opens up as you scroll and hands the whole stage to your media.
          </p>
        </ScrollExpand>
      </div>
      <p className="font-mono text-[11px] tracking-wider text-[var(--muted)] uppercase">
        scroll inside the frame
      </p>
    </div>
  );
}
