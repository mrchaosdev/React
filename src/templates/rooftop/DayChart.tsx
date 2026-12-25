import { useState } from "react";
import { cn } from "@/lib/cn";
import { clock, type Step } from "./energy";

export const SOURCES = [
  { key: "fromRoof", name: "Straight from the roof", colour: "#bd7000" },
  { key: "fromBattery", name: "From the battery", colour: "#0f8a6a" },
  { key: "fromGrid", name: "Bought in", colour: "#4a58b5" },
] as const;

type Hour = { hour: number } & Record<(typeof SOURCES)[number]["key"], number>;

/** What the house uses each hour, split by where it came from. */
export function DayChart({ steps }: { steps: Step[] }) {
  const [at, setAt] = useState<number | null>(null);
  const hours: Hour[] = Array.from({ length: 24 }, (_, h) => {
    const [a, b] = [steps[h * 2], steps[h * 2 + 1]];
    return { hour: h, fromRoof: (a.fromRoof + b.fromRoof) / 2, fromBattery: (a.fromBattery + b.fromBattery) / 2, fromGrid: (a.fromGrid + b.fromGrid) / 2 };
  });
  const top = 5;
  const shown = at === null ? null : hours[at];

  return (
    <figure>
      <figcaption className="flex flex-wrap items-baseline justify-between gap-x-8 gap-y-2">
        <span className="font-semibold">Electricity used each hour, in kWh</span>
        <ul className="flex flex-wrap gap-x-5 gap-y-1 text-[15px]">
          {SOURCES.map((source) => (
            <li key={source.key} className="flex items-center gap-2">
              <span className="size-3 rounded-[3px]" style={{ background: source.colour }} />
              {source.name}
            </li>
          ))}
        </ul>
      </figcaption>
      <div className="relative mt-6 h-72 pl-7 sm:h-80" onPointerLeave={() => setAt(null)}>
        {[0, 1, 2, 3, 4, 5].map((tick) => (
          <div key={tick} aria-hidden className="absolute right-0 left-0 flex items-center gap-2 text-sm text-[var(--muted)] tabular-nums" style={{ bottom: `${(tick / top) * 100}%`, transform: "translateY(50%)" }}>
            <span className="w-5 text-right">{tick}</span>
            <span className="h-px flex-1 bg-[var(--border)]" />
          </div>
        ))}
        <div className="relative flex h-full">
          {hours.map((entry, h) => (
            <button
              key={h}
              type="button"
              aria-label={`${clock(h)}: ${SOURCES.map((s) => `${s.name.toLowerCase()} ${entry[s.key].toFixed(1)}`).join(", ")} kWh`}
              onPointerEnter={() => setAt(h)}
              onPointerDown={() => setAt(h)}
              onFocus={() => setAt(h)}
              onBlur={() => setAt(null)}
              className={cn("flex h-full min-w-0 flex-1 flex-col-reverse items-center gap-[2px] outline-none transition-opacity focus-visible:bg-[var(--border)]", at !== null && at !== h && "opacity-45")}
            >
              {SOURCES.map((source, i) => {
                const value = entry[source.key];
                if (value < 0.03) return null;
                const last = SOURCES.slice(i + 1).every((s) => entry[s.key] < 0.03);
                return (
                  <span
                    key={source.key}
                    className={cn("block w-[68%] max-w-6 transition-[height] duration-300 ease-[var(--ease-out)]", last && "rounded-t-[4px]")}
                    style={{ height: `${(value / top) * 100}%`, background: source.colour }}
                  />
                );
              })}
            </button>
          ))}
        </div>
        {shown ? (
          <div
            className="pointer-events-none absolute top-0 z-10 w-56 bg-[var(--foreground)] p-3 text-sm text-[var(--background)]"
            style={shown.hour < 12 ? { right: 0 } : { left: 28 }}
          >
            <p className="mb-1.5">{clock(shown.hour)} to {clock(shown.hour + 1)}</p>
            {SOURCES.map((source) => (
              <p key={source.key} className="flex items-center gap-2">
                <span className="h-[3px] w-3" style={{ background: source.colour, filter: "brightness(1.5)" }} />
                <strong className="w-8 tabular-nums">{shown[source.key].toFixed(1)}</strong>
                {source.name}
              </p>
            ))}
          </div>
        ) : null}
      </div>
      <div aria-hidden className="mt-3 flex pl-7 text-sm text-[var(--muted)] tabular-nums">
        {[0, 6, 12, 18].map((h) => <span key={h} className="flex-1">{clock(h)}</span>)}
      </div>
      <details className="mt-5 text-[15px]">
        <summary className="w-max cursor-pointer underline underline-offset-4">Show the numbers</summary>
        <div className="mt-3 max-h-72 overflow-auto" tabIndex={0} role="region" aria-label="Hourly numbers">
          <table className="w-full text-left tabular-nums">
            <thead className="sticky top-0 bg-[var(--background)]">
              <tr><th className="py-1 font-semibold">Hour</th>{SOURCES.map((s) => <th key={s.key} className="py-1 font-semibold">{s.name}</th>)}</tr>
            </thead>
            <tbody>
              {hours.map((entry) => (
                <tr key={entry.hour} className="border-t border-[var(--border)]">
                  <th scope="row" className="py-1 font-normal">{clock(entry.hour)}</th>
                  {SOURCES.map((s) => <td key={s.key}>{entry[s.key].toFixed(1)}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </figure>
  );
}
