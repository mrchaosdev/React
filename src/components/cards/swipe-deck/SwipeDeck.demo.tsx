import { SwipeDeck } from "./SwipeDeck";

const PLACES = [
  { id: "lighthouse", name: "A lighthouse", note: "Sleeps two. No neighbours." },
  { id: "cliff-village", name: "A village on a cliff", note: "Bring shoes with grip." },
  { id: "red-boat", name: "A red boat", note: "It leaks a little." },
  { id: "long-pier", name: "The end of a pier", note: "Tea sold until four." },
];

export default function SwipeDeckDemo() {
  return (
    <SwipeDeck
      leftLabel="Skip"
      rightLabel="Go"
      empty="Nowhere left. Undo to look again."
      cards={PLACES.map(({ id, name, note }) => ({
        id,
        content: (
          <>
            <img src={`/images/photos/${id}.webp`} alt="" draggable={false} className="size-full object-cover" />
            <div className="absolute inset-x-0 bottom-0 bg-[var(--surface-2)] px-5 py-4">
              <p className="text-xl font-semibold">{name}</p>
              <p className="text-sm text-[var(--muted)]">{note}</p>
            </div>
          </>
        ),
      }))}
    />
  );
}
