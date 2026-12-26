import { useMemo, useState } from "react";

type Part = { label: string; count: number; color: string; note: string };
export type StatsSectionProps = { title?: string; parts?: Part[] };

/** Counts must add up to 1,000. These are sample figures. */
const PARTS: Part[] = [
  { label: "came on the day we said", count: 951, color: "#f7a8b8", note: "Between the hours on your message, not just the right day." },
  { label: "came a day late", count: 38, color: "#ffd166", note: "Mostly snow. We send the delivery fee back without being asked." },
  { label: "came broken", count: 9, color: "#5ec8d8", note: "A new one went out the same afternoon, and you kept the pieces." },
  { label: "never came", count: 2, color: "#ffffff", note: "One was found a year later behind a radiator in Leeds." },
];

/** One dot for each of a thousand parcels, so a small number still looks like what it is. */
export function StatsSection({ title = "Our last 1,000 parcels", parts = PARTS }: StatsSectionProps) {
  const [at, setAt] = useState(0);
  const part = parts[at];
  const dots = useMemo(() => {
    const all = parts.flatMap((item, index) => Array.from({ length: item.count }, () => index));
    // scatter the rare ones with a fixed shuffle, so they land in the same place on every visit
    let seed = 7;
    for (let i = all.length - 1; i > 0; i--) {
      seed = (seed * 16807) % 2147483647;
      const j = seed % (i + 1);
      [all[i], all[j]] = [all[j], all[i]];
    }
    return all;
  }, [parts]);

  return (
    <section className="grid min-h-[45rem] items-center gap-x-14 gap-y-10 bg-[#3a0b26] px-5 py-12 font-[Darker_Grotesque,sans-serif] text-white sm:px-10 lg:grid-cols-[1fr_1.4fr]">
      <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Darker+Grotesque:wght@500..900&display=swap" precedence="default" />
      <div>
        <p aria-live="polite" className="min-h-[3.3em] text-[clamp(2.8rem,5vw,5.6rem)] leading-[0.82] font-extrabold tracking-[-0.03em] text-balance">
          {title}: {part.count} {part.label}
        </p>
        <p className="mt-4 min-h-[3.3em] max-w-[30ch] text-2xl leading-[1.1] font-medium">{part.note}</p>
        <div role="group" aria-label="Show" className="mt-6 flex flex-col items-start gap-1 text-2xl leading-none font-semibold">
          {parts.map((item, index) => (
            <button key={item.label} type="button" aria-pressed={index === at} onClick={() => setAt(index)} className="flex items-center gap-3 border-b-3 border-transparent py-2 aria-pressed:border-current focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-white">
              <span aria-hidden className="size-4 rounded-full" style={{ background: item.color }} />{item.count} {item.label}
            </button>
          ))}
        </div>
      </div>
      <div aria-hidden className="grid grid-cols-[repeat(25,1fr)] gap-[3px] sm:grid-cols-[repeat(40,1fr)] sm:gap-1">
        {dots.map((index, i) => (
          <span key={i} onPointerEnter={() => setAt(index)} className="aspect-square rounded-full transition-[scale,opacity] duration-300 motion-reduce:transition-none" style={{ background: parts[index].color, opacity: index === at ? 1 : 0.22, scale: index === at ? "1" : ".6" }} />
        ))}
      </div>
    </section>
  );
}

export default StatsSection;
