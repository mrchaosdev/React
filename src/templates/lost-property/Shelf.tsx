import { useId, useState } from "react";
import { Search } from "lucide-react";
import { cn } from "@/lib/cn";

type Item = { tag: string; name: string; where: string; days: number; ask: string };

export const ITEMS: Item[] = [
  { tag: "0417", name: "Umbrella, one orange panel", where: "Coach 3, luggage rack", days: 6, ask: "What is scratched into the handle?" },
  { tag: "0398", name: "Film camera, 50 mm lens", where: "Sleeper 11, under the pillow", days: 19, ask: "What is on the last photo you took?" },
  { tag: "0402", name: "Brown suitcase, two straps", where: "Platform 2, Lisboa", days: 15, ask: "What colour is the lining?" },
  { tag: "0355", name: "Portable television", where: "Bar car, on a stool", days: 61, ask: "Which channel is it stuck on?" },
  { tag: "0421", name: "Old key on a paper tag", where: "Coach 5, seat 42", days: 2, ask: "What is written on the tag?" },
  { tag: "0420", name: "Left glove, green wool", where: "Coach 1, floor", days: 3, ask: "Do you still have the right one?" },
  { tag: "0411", name: "Violin bow, no violin", where: "Coach 4, overhead", days: 11, ask: "Who made the bow?" },
  { tag: "0409", name: "Reading glasses, tortoiseshell", where: "Bar car, by the till", days: 12, ask: "Which arm was repaired?" },
  { tag: "0390", name: "Box of 40 tulip bulbs", where: "Coach 2, seat 18", days: 24, ask: "What colour will they be?" },
  { tag: "0386", name: "Wedding speech, four pages", where: "Sleeper 7, desk", days: 27, ask: "How does the second page begin?" },
  { tag: "0371", name: "Chess set, missing a bishop", where: "Bar car, window table", days: 44, ask: "What stands in for the bishop?" },
  { tag: "0349", name: "Single ski", where: "Vestibule, coach 6", days: 66, ask: "Left or right?" },
];

const field = "mt-1.5 w-full border-b-2 border-[#0b2a23] bg-transparent py-2 text-lg outline-none placeholder:text-[#0b2a23]/55 focus-visible:border-[#c2410c]";

/** The part that does something: find a thing, then prove it is yours. */
export function Shelf({ picked, onPick }: { picked: string; onPick: (tag: string) => void }) {
  const id = useId();
  const [query, setQuery] = useState("");
  const [claimed, setClaimed] = useState<string[]>([]);
  const found = ITEMS.filter((item) => `${item.name} ${item.where} ${item.tag}`.toLowerCase().includes(query.trim().toLowerCase()));
  const item = ITEMS.find((entry) => entry.tag === picked) ?? ITEMS[0];
  const done = claimed.includes(item.tag);

  return (
    <section id="shelf" className="bg-[#efe7d2] text-[#0b2a23]">
      <div className="grid lg:grid-cols-[1fr_27rem]">
        <div className="px-5 py-14 sm:px-10 lg:py-20">
          <h2 className="font-[Barlow_Condensed] text-[clamp(2.75rem,6vw,5.5rem)] leading-[0.92] font-medium">On the shelf tonight</h2>
          <label className="mt-8 flex max-w-xl items-center gap-3 border-b-2 border-[#0b2a23] focus-within:border-[#c2410c]">
            <Search aria-hidden className="size-5 shrink-0" />
            <span className="sr-only">Search the shelf</span>
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="glove, bar car, 0417"
              className="w-full bg-transparent py-3 text-xl outline-none placeholder:text-[#0b2a23]/55"
            />
          </label>
          <ul className="mt-6">
            {found.map((entry) => (
              <li key={entry.tag}>
                <button
                  type="button"
                  aria-pressed={entry.tag === item.tag}
                  onClick={() => onPick(entry.tag)}
                  className={cn(
                    "grid w-full grid-cols-[3.5rem_1fr_auto] items-baseline gap-x-4 border-b border-[#0b2a23]/25 px-2 py-3 text-left hover:bg-[#e2d8bd] focus-visible:outline-3 focus-visible:-outline-offset-3 focus-visible:outline-[#c2410c]",
                    entry.tag === item.tag && "bg-[#0b2a23] text-[#efe7d2] hover:bg-[#0b2a23]",
                  )}
                >
                  <span className="tabular-nums">{entry.tag}</span>
                  <span>
                    <span className="block text-xl leading-snug font-medium">{entry.name}</span>
                    <span className="block text-[15px] opacity-80">{entry.where}</span>
                  </span>
                  <span className="text-[15px] tabular-nums">{claimed.includes(entry.tag) ? "Claimed" : `${entry.days} days`}</span>
                </button>
              </li>
            ))}
          </ul>
          <p role="status" className="mt-5">
            {found.length ? "" : `Nothing matches “${query}”. It may still be on the train. Things reach us the next morning.`}
          </p>
        </div>

        <div className="bg-[#ff6b2c] px-5 py-14 sm:px-10 lg:py-20">
          <form
            className="lg:sticky lg:top-12"
            onSubmit={(event) => {
              event.preventDefault();
              setClaimed((list) => [...list, item.tag]);
            }}
          >
            <p className="font-[Barlow_Condensed] text-[7rem] leading-[0.8] font-medium tabular-nums">{item.tag}</p>
            <p className="mt-5 text-2xl leading-tight font-medium">{item.name}</p>
            {done ? (
              <div role="status" className="mt-8 border-t-2 border-[#0b2a23] pt-5 text-lg">
                <p>Held for you until Sunday. Bring the tag number and something with your name on it.</p>
                <p className="mt-3">This is a demo, so nothing was sent.</p>
              </div>
            ) : (
              <div key={item.tag} className="mt-8 space-y-6">
                <div>
                  <label htmlFor={`${id}-name`} className="font-medium">Your name</label>
                  <input id={`${id}-name`} required autoComplete="name" className={field} />
                </div>
                <div>
                  <label htmlFor={`${id}-proof`} className="font-medium">{item.ask}</label>
                  <textarea id={`${id}-proof`} required rows={2} className={cn(field, "resize-none")} />
                </div>
                <button
                  type="submit"
                  className="w-full bg-[#0b2a23] px-5 py-4 text-lg font-medium text-[#efe7d2] hover:bg-black focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-[#0b2a23]"
                >
                  This is mine
                </button>
              </div>
            )}
          </form>
        </div>
      </div>
    </section>
  );
}
